import { expect, test } from "@playwright/test";
import { site } from "@/content/data/site";
import { cookies } from "@/content/data/i18n/cookies";
import { whatsapp } from "@/content/data/i18n/whatsapp";

const CTA = '[data-cta="whatsapp-flotante"]';

for (const { idioma, path } of [
  { idioma: "es", path: "/" },
  { idioma: "en", path: "/en" },
] as const) {
  test(`${path}: el botón de WhatsApp aparece al decidir sobre las cookies, con número, mensaje y evento`, async ({ page }) => {
    await page.goto(path);
    const aceptar = page.getByRole("button", { name: cookies[idioma].soloNecesarias });
    await expect(aceptar).toBeVisible();
    await expect(page.locator(CTA)).toHaveCount(0);

    await aceptar.click();
    const boton = page.getByRole("link", { name: whatsapp[idioma].etiqueta });
    await expect(boton).toBeVisible();

    const url = new URL((await boton.getAttribute("href")) ?? "");
    expect(url.origin + url.pathname).toBe(`https://wa.me/${site.contacto.whatsapp.replace(/\D/g, "")}`);
    expect(url.searchParams.get("text")).toBe(whatsapp[idioma].mensaje);

    await page.evaluate((s) => document.querySelector(s)?.addEventListener("click", (e) => e.preventDefault()), CTA);
    await boton.click();
    const eventos = await page.evaluate(() =>
      ((window as Window & { dataLayer?: Record<string, unknown>[] }).dataLayer ?? []).filter((e) => e.event === "whatsapp_click"),
    );
    expect(eventos).toEqual([expect.objectContaining({ ubicacion: "flotante", idioma })]);
  });
}

test("a 375 px el botón abierto no causa scroll horizontal", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");
  await page.getByRole("button", { name: cookies.es.soloNecesarias }).click();
  // El texto se presenta solo durante unos segundos.
  await expect.poll(async () => (await page.locator(CTA).boundingBox())?.width ?? 0).toBeGreaterThan(200);
  const caja = await page.locator(CTA).boundingBox();
  expect(caja?.x ?? -1).toBeGreaterThanOrEqual(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("la tarjeta digital y los demos no llevan el botón flotante", async ({ page }) => {
  for (const path of ["/contacto/federico-orozco", "/demos-ml"]) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(200);
    await page.getByRole("button", { name: cookies.es.soloNecesarias }).click();
    await expect(page.getByRole("button", { name: cookies.es.soloNecesarias })).toHaveCount(0);
    await expect(page.locator(CTA)).toHaveCount(0);
    await page.evaluate(() => localStorage.clear());
    await page.context().clearCookies();
  }
});

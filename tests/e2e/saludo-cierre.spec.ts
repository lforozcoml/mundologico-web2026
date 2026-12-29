import { expect, test } from "@playwright/test";
import { CALENDARIO_URL } from "../../src/content/data/site";
import { RUTA_SALUDO, VERSION_AVISO_SALUDO, textosSaludo, textosSaludoEn } from "../../src/content/data/saludo-navidad";

/** Servidor con SALUDO_CIERRE en el pasado (playwright.config.ts). */
const CERRADO = "http://localhost:3102";

for (const { q, tx } of [
  { q: "?t=k7f3q2ab", tx: textosSaludo },
  { q: "?t=k7f3q2ab&lang=en", tx: textosSaludoEn },
]) {
  test(`cerrado ${q}: página de cierre, sin agente y con agenda`, async ({ page }) => {
    await page.goto(`${CERRADO}${RUTA_SALUDO}${q}`);
    await expect(page.locator("main")).toHaveAttribute("data-demo-estado", "cerrado");
    await expect(page.locator("h1")).toHaveText(tx.cierre.titulo);
    await expect(page).toHaveTitle(new RegExp(tx.cierre.metaTitulo));
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
    await expect(page.getByRole("button", { name: tx.escuchar })).toHaveCount(0);
    await expect(page.getByRole("link", { name: tx.agendar })).toHaveAttribute("href", CALENDARIO_URL);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test("cerrado: la API no registra autorizaciones", async ({ request }) => {
  const res = await request.post(`${CERRADO}/api/saludo/autorizacion`, {
    data: { t: null, version: VERSION_AVISO_SALUDO, autoriza: true },
  });
  expect(res.status()).toBe(410);
});

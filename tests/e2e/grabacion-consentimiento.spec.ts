import { expect, test, type Page } from "@playwright/test";
import { cookies } from "../../src/content/data/i18n/cookies";

/**
 * La grabación de la navegación (Sentry Replay) solo arranca si la persona aceptó la
 * analítica en el aviso que la menciona. Replay guarda su sesión en sessionStorage desde que
 * arranca, tanto si graba como si solo espera un error: sirve de señal sin depender del
 * muestreo del 10 %.
 */
const TX = cookies.es;
const INGESTA = "**/*.ingest.us.sentry.io/**";

const sesionReplay = (page: Page) => page.evaluate(() => sessionStorage.getItem("sentryReplaySession"));

/** Nunca deja salir nada a Sentry. Devuelve los cuerpos que intentó mandar la página. */
async function interceptarSentry(page: Page): Promise<string[]> {
  const cuerpos: string[] = [];
  await page.route(INGESTA, (route) => {
    cuerpos.push(route.request().postDataBuffer()?.toString("utf8") ?? "");
    return route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
  });
  return cuerpos;
}

/** Sentry ya inició: mandó algo (la traza de carga de la página). */
const sentryListo = (cuerpos: string[]) => expect.poll(() => cuerpos.length, { timeout: 15_000 }).toBeGreaterThan(0);

async function decisionGuardada(page: Page, decision: Record<string, unknown>) {
  await page.addInitScript((d) => {
    if (!localStorage.getItem("ml-consent")) localStorage.setItem("ml-consent", JSON.stringify(d));
  }, { version: 1, updatedAt: new Date().toISOString(), ...decision });
}

test("sin decisión no se graba", async ({ page }) => {
  const cuerpos = await interceptarSentry(page);
  await page.goto("/");
  await expect(page.getByRole("button", { name: TX.aceptarTodas })).toBeVisible();
  await sentryListo(cuerpos);
  expect(await sesionReplay(page)).toBeNull();
});

test("una decisión anterior al aviso de grabación no la autoriza", async ({ page }) => {
  await decisionGuardada(page, { analytics: true, marketing: true });
  const cuerpos = await interceptarSentry(page);
  await page.goto("/");
  await sentryListo(cuerpos);
  expect(await sesionReplay(page)).toBeNull();
  // Tampoco se le vuelve a preguntar: su decisión sobre cookies sigue vigente.
  await expect(page.getByRole("button", { name: TX.aceptarTodas })).toHaveCount(0);
});

test("al aceptar arranca, sigue tras recargar y se detiene al retirar la aceptación", async ({ page }) => {
  await interceptarSentry(page);
  await page.goto("/");
  await page.getByRole("button", { name: TX.aceptarTodas }).click();
  await expect.poll(() => sesionReplay(page)).not.toBeNull();

  await page.reload();
  await expect.poll(() => sesionReplay(page)).not.toBeNull();

  await page.getByRole("button", { name: TX.botonFooter }).click();
  await page.getByRole("button", { name: TX.soloNecesarias }).click();
  await expect.poll(() => sesionReplay(page)).toBeNull();

  const cuerpos = await interceptarSentry(page);
  await page.reload();
  await sentryListo(cuerpos);
  expect(await sesionReplay(page)).toBeNull();
});

test("solo necesarias no graba", async ({ page }) => {
  const cuerpos = await interceptarSentry(page);
  await page.goto("/");
  await page.getByRole("button", { name: TX.soloNecesarias }).click();
  await sentryListo(cuerpos);
  expect(await sesionReplay(page)).toBeNull();
});

test("Sentry no recibe el nombre ni la empresa de los enlaces personalizados", async ({ page }) => {
  await decisionGuardada(page, { analytics: false, marketing: false });
  const cuerpos = await interceptarSentry(page);
  await page.goto("/demos-ml/agente-voz?u=NombrePrivado&c=EmpresaPrivada");
  // Los spans de la carga son los que llevan la URL de la página.
  await expect.poll(() => cuerpos.some((c) => c.includes('"type":"span"')), { timeout: 15_000 }).toBe(true);
  expect(cuerpos.join("\n")).not.toContain("NombrePrivado");
  expect(cuerpos.join("\n")).not.toContain("EmpresaPrivada");
});

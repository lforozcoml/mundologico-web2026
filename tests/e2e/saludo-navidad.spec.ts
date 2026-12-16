import { expect, test, type Page } from "@playwright/test";
import { CALENDARIO_URL } from "../../src/content/data/site";
import { WIDGET_SCRIPT_URL } from "../../src/content/data/demo-agente-voz";
import { RUTA_SALUDO, VERSION_AVISO_SALUDO, textosSaludo as TX } from "../../src/content/data/saludo-navidad";
import { eventos, preparar } from "./support/contacto";

/**
 * Saludo navideño. Su bandera y el registro de autorizaciones son estado del servidor
 * simulado, así que este archivo corre en serie. No toca la bandera del demo de voz.
 * SALUDO_CODIGOS de prueba: {"k7f3q2ab":"Empresa Prueba"} (playwright.config.ts).
 */
const SIMULADOS = "http://localhost:3101";
test.describe.configure({ mode: "serial" });

/** Bandera propia del saludo (MAKE_SALUDO_ESTADO_URL), aparte de la del demo de voz. */
async function bandera(page: Page, enabled: boolean) {
  await page.request.post(`${SIMULADOS}/__saludo-estado`, { data: { enabled } });
}
async function fallaMake(page: Page, falla: boolean) {
  await page.request.post(`${SIMULADOS}/__saludo-falla`, { data: { falla } });
}
async function autorizaciones(page: Page): Promise<{ secreto: string | null; cuerpo: Record<string, unknown> }[]> {
  return ((await (await page.request.get(`${SIMULADOS}/__saludo`)).json()) as { saludo: [] }).saludo;
}
async function vigilarWidget(page: Page) {
  const pedidos: string[] = [];
  await page.route("https://unpkg.com/@elevenlabs/**", (route) => {
    pedidos.push(route.request().url());
    return route.fulfill({ contentType: "application/javascript", body: "window.__widgetCargado = true;" });
  });
  return pedidos;
}

test.beforeEach(async ({ page }) => {
  await preparar(page);
  await bandera(page, true);
  await fallaMake(page, false);
});
test.afterAll(async ({ request }) => {
  await request.post(`${SIMULADOS}/__saludo-estado`, { data: { enabled: false } });
  await request.post(`${SIMULADOS}/__saludo-falla`, { data: { falla: false } });
});

test("con código válido: empresa en título y transcripción, noindex, sin scroll horizontal", async ({ page, request }) => {
  const res = await request.get(`${RUTA_SALUDO}?t=k7f3q2ab`);
  expect(res.headers()["x-robots-tag"]).toBe("noindex, nofollow");
  const html = await res.text();
  expect(html).not.toContain("unpkg.com");

  await page.goto(`${RUTA_SALUDO}?t=k7f3q2ab`);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
  await expect(page.locator("h1")).toHaveText("Feliz Navidad, equipo de Empresa Prueba");
  expect(await page.locator("h1").count()).toBe(1);
  await expect(page.getByTestId("pesebre")).toBeVisible();
  await page.getByText(TX.transcripcionTitulo).click();
  await expect(page.getByText("Hola, equipo de Empresa Prueba.")).toBeVisible();
  await expect(page.getByRole("link", { name: TX.agendar })).toHaveAttribute("href", CALENDARIO_URL);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(await eventos(page, "saludo_vista")).toEqual([{ event: "saludo_vista" }]);
});

test("sin código o con código inventado: saludo genérico", async ({ page }) => {
  for (const q of ["", "?t=zzzzzzzz", "?t=<script>"]) {
    await page.goto(`${RUTA_SALUDO}${q}`);
    await expect(page.locator("h1")).toHaveText(TX.tituloGenerico);
    await expect(page.locator("body")).not.toContainText("zzzzzzzz");
  }
});

test("el botón espera la casilla, registra la autorización y solo entonces carga el widget", async ({ page }) => {
  const pedidos = await vigilarWidget(page);
  const antes = (await autorizaciones(page)).length;
  await page.goto(`${RUTA_SALUDO}?t=k7f3q2ab`);

  const boton = page.getByRole("button", { name: TX.escuchar });
  await expect(boton).toBeDisabled();
  await expect(boton).toBeInViewport();
  await expect(page.locator("elevenlabs-convai")).toHaveCount(0);

  await page.getByLabel(TX.aviso.casilla).check();
  await expect(boton).toBeEnabled();
  await boton.click();

  const widget = page.locator("elevenlabs-convai");
  await expect(widget).toHaveCount(1);
  await expect(widget).toHaveAttribute("agent-id", "agente_saludo_de_prueba");
  await expect(widget).toHaveAttribute("dynamic-variables", JSON.stringify({ company_name: "Empresa Prueba", user_name: "visitante" }));
  await expect(page.getByRole("status")).toHaveText(TX.listo);
  await expect.poll(() => pedidos).toEqual([WIDGET_SCRIPT_URL]);

  const nuevas = (await autorizaciones(page)).slice(antes);
  expect(nuevas).toHaveLength(1);
  expect(nuevas[0].cuerpo).toMatchObject({
    tipo: "saludo_navidad_autorizacion",
    codigo: "k7f3q2ab",
    empresa: "Empresa Prueba",
    version_aviso: VERSION_AVISO_SALUDO,
  });
  expect(nuevas[0].cuerpo).not.toHaveProperty("ip");
  expect(await eventos(page, "saludo_autorizado")).toEqual([{ event: "saludo_autorizado" }]);
});

test("si Make falla, no carga el widget y avisa", async ({ page }) => {
  const pedidos = await vigilarWidget(page);
  await fallaMake(page, true);
  await page.goto(`${RUTA_SALUDO}?t=k7f3q2ab`);
  await page.getByLabel(TX.aviso.casilla).check();
  await page.getByRole("button", { name: TX.escuchar }).click();
  // getByRole("alert") también encuentra el anunciador de rutas de Next, que está vacío.
  await expect(page.getByText(TX.errorAutorizacion)).toHaveAttribute("role", "alert");
  await expect(page.locator("elevenlabs-convai")).toHaveCount(0);
  await page.waitForLoadState("networkidle");
  expect(pedidos).toEqual([]);
});

test("la API rechaza cuerpos sin autorización o con otra versión del aviso", async ({ request }) => {
  for (const data of [{ t: "k7f3q2ab", version: VERSION_AVISO_SALUDO }, { t: "k7f3q2ab", version: "vieja", autoriza: true }]) {
    const res = await request.post("/api/saludo/autorizacion", { data, headers: { "x-forwarded-for": "10.9.9.9" } });
    expect(res.status()).toBe(422);
  }
});

test("bandera apagada: mensaje y sin widget", async ({ page }) => {
  await bandera(page, false);
  await page.goto(`${RUTA_SALUDO}?t=k7f3q2ab`);
  await expect(page.locator("h1")).toHaveText(TX.desactivado.titulo);
  await expect(page.getByRole("button", { name: TX.escuchar })).toHaveCount(0);
});

test("la herramienta mostrar_agenda del agente resalta el botón de agendar sin abrir ventanas", async ({ page }) => {
  await vigilarWidget(page);
  await page.goto(`${RUTA_SALUDO}?t=k7f3q2ab`);
  await page.getByLabel(TX.aviso.casilla).check();
  await page.getByRole("button", { name: TX.escuchar }).click();
  await expect(page.locator("elevenlabs-convai")).toHaveCount(1);

  const agendar = page.getByRole("link", { name: TX.agendar });
  await expect(agendar).toHaveAttribute("data-resaltado", "false");

  // Simula lo que hace el widget al iniciar la llamada y luego la llamada del agente a la herramienta.
  const respuesta = await page.evaluate(() => {
    const config: { clientTools?: Record<string, () => string> } = {};
    const ev = Object.assign(new Event("elevenlabs-convai:call"), { detail: { config } });
    document.querySelector("elevenlabs-convai")?.dispatchEvent(ev);
    return config.clientTools?.mostrar_agenda?.() ?? null;
  });
  expect(respuesta).not.toBeNull();
  await expect(agendar).toHaveAttribute("data-resaltado", "true");
  await expect(agendar).toBeInViewport();
  await expect(page.getByText(TX.agendaResaltada)).toHaveCount(1);
  expect(page.context().pages()).toHaveLength(1);
  expect(await eventos(page, "saludo_agenda_mostrada")).toEqual([{ event: "saludo_agenda_mostrada" }]);
});

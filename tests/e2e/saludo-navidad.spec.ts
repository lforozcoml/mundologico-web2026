import { expect, test, type Page, type WebSocketRoute } from "@playwright/test";
import { CALENDARIO_URL } from "../../src/content/data/site";
import {
  RUTA_SALUDO,
  VERSION_AVISO_SALUDO,
  VERSION_AVISO_SALUDO_EN,
  textosSaludo as TX,
  textosSaludoEn as TX_EN,
} from "../../src/content/data/saludo-navidad";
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
/**
 * Simula el servidor de conversaciones de ElevenLabs. Responde el saludo inicial que
 * el SDK espera y guarda los mensajes que manda la página.
 */
async function simularElevenLabs(page: Page, opciones: { falla?: boolean } = {}) {
  const estado: { urls: string[]; mensajes: { type?: string }[]; ws: WebSocketRoute | null } = { urls: [], mensajes: [], ws: null };
  await page.routeWebSocket(/wss:\/\/api\.elevenlabs\.io\/.*/, (ws) => {
    estado.urls.push(ws.url());
    estado.ws = ws;
    if (opciones.falla) {
      void ws.close({ code: 1008, reason: "agente no permitido" });
      return;
    }
    let saludado = false;
    ws.onMessage((m) => {
      const msg = JSON.parse(String(m)) as { type?: string };
      estado.mensajes.push(msg);
      if (!saludado) {
        saludado = true;
        ws.send(
          JSON.stringify({
            type: "conversation_initiation_metadata",
            conversation_initiation_metadata_event: {
              conversation_id: "conv_prueba",
              agent_output_audio_format: "pcm_16000",
              user_input_audio_format: "pcm_16000",
            },
          }),
        );
      }
    });
  });
  return estado;
}

/** Micrófono falso para que getUserMedia funcione sin hardware. */
test.use({ permissions: ["microphone"] });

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
  await expect(page.locator("h1")).toHaveText("¡Feliz Navidad, equipo de Empresa Prueba!");
  expect(await page.locator("h1").count()).toBe(1);
  await expect(page.getByTestId("pesebre")).toBeVisible();
  // El texto del saludo solo aparece si no se puede escuchar.
  await expect(page.getByText(TX.transcripcionTitulo)).toHaveCount(0);
  await expect(page.getByRole("link", { name: TX.agendar })).toHaveAttribute("href", CALENDARIO_URL);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(await eventos(page, "saludo_vista")).toEqual([{ event: "saludo_vista" }]);
});

test("código que no está en SALUDO_CODIGOS se busca en Airtable", async ({ page }) => {
  await simularElevenLabs(page);
  const antes = (await autorizaciones(page)).length;
  await page.goto(`${RUTA_SALUDO}?t=m4r9t2qx5w`);
  await expect(page.locator("h1")).toHaveText("¡Feliz Navidad, equipo de Empresa Airtable!");
  await page.getByRole("button", { name: TX.escuchar }).click();
  await expect(page.getByRole("button", { name: TX.terminar })).toBeVisible();
  const nuevas = (await autorizaciones(page)).slice(antes);
  expect(nuevas[0]?.cuerpo).toMatchObject({ codigo: "m4r9t2qx5w", empresa: "Empresa Airtable" });
});

test("sin código o con código inventado: saludo genérico", async ({ page }) => {
  for (const q of ["", "?t=zzzzzzzz", "?t=<script>"]) {
    await page.goto(`${RUTA_SALUDO}${q}`);
    await expect(page.locator("h1")).toHaveText(TX.tituloGenerico);
    await expect(page.locator("body")).not.toContainText("zzzzzzzz");
  }
});

test("un solo botón: pide micrófono, registra la autorización y solo entonces abre la conversación", async ({ page }) => {
  const el = await simularElevenLabs(page);
  const antes = (await autorizaciones(page)).length;
  await page.goto(`${RUTA_SALUDO}?t=k7f3q2ab`);

  const boton = page.getByRole("button", { name: TX.escuchar });
  await expect(boton).toBeEnabled();
  await expect(boton).toBeInViewport();
  // Sin casilla: el aviso corto va debajo del botón y tocarlo es la autorización.
  await expect(page.getByRole("checkbox")).toHaveCount(0);
  await expect(page.getByText(/Al tocar el botón autorizas/)).toBeVisible();
  expect(await eventos(page, "saludo_autorizado")).toEqual([]);
  await boton.click();

  await expect(page.getByRole("button", { name: TX.terminar })).toBeVisible();
  await expect.poll(() => el.urls.length).toBe(1);
  expect(el.urls[0]).toContain("agent_id=agente_saludo_de_prueba");
  await expect.poll(() => el.mensajes[0]?.type).toBe("conversation_initiation_client_data");
  expect(JSON.stringify(el.mensajes[0])).toContain('"company_name":"Empresa Prueba"');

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

  await page.getByRole("button", { name: TX.terminar }).click();
  await expect(page.getByRole("button", { name: TX.otraVez })).toBeVisible();
  await expect(page.getByText(TX.terminada)).toBeVisible();
});

test("?lang=en: textos en inglés, agente en inglés y aviso en inglés registrado", async ({ page }) => {
  const el = await simularElevenLabs(page);
  const antes = (await autorizaciones(page)).length;
  await page.goto(`${RUTA_SALUDO}?t=k7f3q2ab&lang=en`);
  await expect(page.locator("h1")).toHaveText("Merry Christmas, Empresa Prueba team!");
  await expect(page.locator("main")).toHaveAttribute("lang", "en");
  await expect.poll(() => page.evaluate(() => document.documentElement.lang)).toBe("en");
  await expect(page.getByText(/By tapping the button/)).toBeVisible();
  await expect(page.locator("body")).not.toContainText("Feliz Navidad");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.getByRole("button", { name: TX_EN.escuchar }).click();
  await expect(page.getByRole("button", { name: TX_EN.terminar })).toBeVisible();
  await expect.poll(() => el.urls.length).toBe(1);
  expect(el.urls[0]).toContain("agent_id=agente_saludo_en_de_prueba");
  // El primer mensaje llega un instante después de abrir el socket.
  await expect.poll(() => el.mensajes[0]?.type).toBe("conversation_initiation_client_data");
  expect(JSON.stringify(el.mensajes[0])).toContain('"user_name":"visitor"');
  const nuevas = (await autorizaciones(page)).slice(antes);
  expect(nuevas[0]?.cuerpo).toMatchObject({ codigo: "k7f3q2ab", version_aviso: VERSION_AVISO_SALUDO_EN });

  // Sin código, en inglés: saludo genérico en inglés.
  await page.goto(`${RUTA_SALUDO}?lang=en`);
  await expect(page.locator("h1")).toHaveText(TX_EN.tituloGenerico);
});

test("si Make falla, no abre la conversación y avisa", async ({ page }) => {
  const el = await simularElevenLabs(page);
  await fallaMake(page, true);
  await page.goto(`${RUTA_SALUDO}?t=k7f3q2ab`);
  await page.getByRole("button", { name: TX.escuchar }).click();
  // getByRole("alert") también encuentra el anunciador de rutas de Next, que está vacío.
  await expect(page.getByText(TX.errorAutorizacion)).toHaveAttribute("role", "alert");
  await page.waitForLoadState("networkidle");
  expect(el.urls).toEqual([]);
});

test("si ElevenLabs rechaza la conexión, avisa y deja reintentar", async ({ page }) => {
  await simularElevenLabs(page, { falla: true });
  await page.goto(`${RUTA_SALUDO}?t=k7f3q2ab`);
  await page.getByRole("button", { name: TX.escuchar }).click();
  await expect(page.getByText(TX.errorLlamada)).toHaveAttribute("role", "alert");
  await expect(page.getByText("agente no permitido")).toBeVisible();
  await page.getByText(TX.transcripcionTitulo).click();
  await expect(page.getByText("Hola, equipo de Empresa Prueba.")).toBeVisible();
  await expect(page.getByRole("button", { name: TX.escuchar })).toBeEnabled();
});

test("la API rechaza cuerpos sin autorización o con otra versión del aviso", async ({ request }) => {
  for (const data of [{ t: "k7f3q2ab", version: VERSION_AVISO_SALUDO }, { t: "k7f3q2ab", version: "vieja", autoriza: true }]) {
    const res = await request.post("/api/saludo/autorizacion", { data, headers: { "x-forwarded-for": "10.9.9.9" } });
    expect(res.status()).toBe(422);
  }
});

test("bandera apagada: mensaje y sin botón", async ({ page }) => {
  await bandera(page, false);
  await page.goto(`${RUTA_SALUDO}?t=k7f3q2ab`);
  await expect(page.locator("h1")).toHaveText(TX.desactivado.titulo);
  await expect(page.getByRole("button", { name: TX.escuchar })).toHaveCount(0);
});

test("la herramienta mostrar_agenda del agente resalta el botón de agendar sin abrir ventanas", async ({ page }) => {
  const el = await simularElevenLabs(page);
  await page.goto(`${RUTA_SALUDO}?t=k7f3q2ab`);
  await page.getByRole("button", { name: TX.escuchar }).click();
  await expect(page.getByRole("button", { name: TX.terminar })).toBeVisible();
  // La sesión queda lista cuando el estado pasa de "conectando" a hablando o escuchando.
  await expect(page.locator("[data-estado]")).toHaveAttribute("data-estado", /hablando|escuchando/);

  const agendar = page.getByRole("link", { name: TX.agendar });
  await expect(agendar).toHaveAttribute("data-resaltado", "false");

  el.ws?.send(
    JSON.stringify({
      type: "client_tool_call",
      client_tool_call: { tool_name: "mostrar_agenda", tool_call_id: "llamada_1", parameters: {} },
    }),
  );
  await expect(agendar).toHaveAttribute("data-resaltado", "true");
  await expect(agendar).toBeInViewport();
  await expect(page.getByText(TX.agendaResaltada)).toHaveCount(1);
  await expect.poll(() => el.mensajes.some((m) => m.type === "client_tool_result")).toBe(true);
  expect(page.context().pages()).toHaveLength(1);
  expect(await eventos(page, "saludo_agenda_mostrada")).toEqual([{ event: "saludo_agenda_mostrada" }]);
});

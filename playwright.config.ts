import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const SIMULADOS_PORT = 3101;
/** Mismo build, con el saludo navideño ya cerrado (saludo-cierre.spec.ts). */
const CERRADO_PORT = 3102;
const SIMULADOS_URL = `http://localhost:${SIMULADOS_PORT}`;

// Corre contra el build de producción (next start) para probar el .vcf estático tal como queda en Vercel.
// /api/contact apunta a servicios simulados: los tests nunca llegan a Make ni a Cloudflare reales.
export default defineConfig({
  testDir: "./tests/e2e",
  outputDir: "./test-results",
  use: { baseURL: `http://localhost:${PORT}` },
  projects: [
    {
      name: "mobile",
      use: {
        ...devices["iPhone 13"],
        browserName: "chromium",
        // Micrófono falso para el saludo navideño (getUserMedia sin hardware ni diálogo).
        launchOptions: {
          args: [
            "--use-fake-device-for-media-stream",
            "--use-fake-ui-for-media-stream",
            // Las pruebas no deben sumar visitas ni leads falsos a Analytics, ni errores a Sentry.
            "--host-resolver-rules=MAP *.googletagmanager.com ~NOTFOUND, MAP *.google-analytics.com ~NOTFOUND, MAP *.sentry.io ~NOTFOUND",
          ],
        },
      },
    },
  ],
  webServer: [
    {
      command: `node tests/e2e/support/servicios-simulados.mjs`,
      url: `${SIMULADOS_URL}/salud`,
      env: { PORT: String(SIMULADOS_PORT) },
      reuseExistingServer: false,
    },
    {
      command: `npm run build && npx next start -p ${PORT}`,
      url: `http://localhost:${PORT}/contacto`,
      // process.env gana sobre .env.local, así que estos valores reemplazan los reales.
      env: {
        MAKE_WEBHOOK_URL: `${SIMULADOS_URL}/make`,
        MAKE_WEBHOOK_SECRET: "secreto-de-prueba",
        TURNSTILE_SECRET_KEY: "secreto-turnstile-de-prueba",
        TURNSTILE_VERIFY_URL: `${SIMULADOS_URL}/turnstile`,
        // Bandera del demo de voz: el fetch es server-side, así que se simula aquí y no con page.route.
        MAKE_DEMO_ESTADO_URL: `${SIMULADOS_URL}/demo-estado`,
        // Se fija en el build (npm run build corre con este env). No es un agente real.
        NEXT_PUBLIC_ELEVENLABS_AGENT_ID: "agente_de_prueba",
        // Saludo navideño (/demos-ml/saludo): agente, códigos y registro de autorizaciones simulados.
        NEXT_PUBLIC_ELEVENLABS_SALUDO_AGENT_ID: "agente_saludo_de_prueba",
        NEXT_PUBLIC_ELEVENLABS_SALUDO_AGENT_ID_EN: "agente_saludo_en_de_prueba",
        SALUDO_CODIGOS: '{"k7f3q2ab":"Empresa Prueba"}',
        MAKE_SALUDO_WEBHOOK_URL: `${SIMULADOS_URL}/make-saludo`,
        MAKE_SALUDO_ESTADO_URL: `${SIMULADOS_URL}/saludo-estado`,
        // Lejos, para que las pruebas del saludo abierto no fallen al pasar la fecha real de cierre.
        SALUDO_CIERRE: "2099-01-01T00:00:00Z",
        // Códigos del saludo en Airtable: el simulado solo conoce m4r9t2qx5w.
        AIRTABLE_SALUDO_TOKEN: "token-airtable-de-prueba",
        AIRTABLE_SALUDO_API_URL: SIMULADOS_URL,
      },
      // Nunca reutilizar un servidor ya abierto: no tendría estas variables y enviaría leads reales.
      reuseExistingServer: false,
      timeout: 240_000,
    },
    {
      // Playwright arranca los servidores en orden: el build de arriba ya terminó.
      command: `npx next start -p ${CERRADO_PORT}`,
      url: `http://localhost:${CERRADO_PORT}/contacto`,
      env: {
        SALUDO_CIERRE: "2020-01-01T00:00:00Z",
        MAKE_DEMO_ESTADO_URL: `${SIMULADOS_URL}/demo-estado`,
        // Peor caso: el saludo comparte bandera con el demo de voz, y está prendida.
        MAKE_SALUDO_ESTADO_URL: `${SIMULADOS_URL}/demo-estado`,
        MAKE_SALUDO_WEBHOOK_URL: `${SIMULADOS_URL}/make-saludo`,
        AIRTABLE_SALUDO_API_URL: SIMULADOS_URL,
      },
      reuseExistingServer: false,
    },
  ],
});

// Servidor que simula Turnstile y Make para los tests de /api/contact.
// next start apunta aquí por variables de entorno (ver playwright.config.ts): ningún test llega a los servicios reales.
// Sin estado global por test: cada test usa un email propio y filtra el registro por ese email,
// así los archivos de test pueden correr en paralelo.
//
//   POST /turnstile               siempre success
//   POST /make                    200, o 500 si el email contiene "falla-make"
//   GET  /__registro?email=...    { make: [...] } con cuerpo y header secreto de ese email
//   GET  /demo-estado             bandera del demo de voz; POST /__demo-estado {status, cuerpo, demoraMs} la cambia
//   POST /make-saludo             autorizaciones del saludo; GET /__saludo las lista, POST /__saludo-falla {falla} hace que respondan 500
//   GET  /saludo-estado           bandera propia del saludo; POST /__saludo-estado {enabled} la cambia
//   GET  /v0/:base/:tabla         búsqueda de Airtable "Saludo · Códigos": responde solo el código activo m4r9t2qx5w (token "token-airtable-de-prueba")
import { createServer } from "node:http";

const PORT = Number(process.env.PORT ?? 3101);
const make = [];
/** Respuesta de GET /demo-estado. Arranca apagada, como en producción hoy. */
let demoEstado = { status: 200, cuerpo: '{"enabled": false}' };
/** Autorizaciones recibidas del saludo navideño (MAKE_SALUDO_WEBHOOK_URL). */
const saludo = [];
let saludoFalla = false;
/** Bandera propia del saludo (MAKE_SALUDO_ESTADO_URL). POST /__saludo-estado {enabled} la cambia. */
let saludoEstado = false;

function leer(req) {
  return new Promise((resolve) => {
    let datos = "";
    req.on("data", (c) => (datos += c));
    req.on("end", () => resolve(datos));
  });
}

function json(res, status, cuerpo) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(cuerpo));
}

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${PORT}`);
  const texto = await leer(req);

  if (req.method === "GET" && url.pathname === "/salud") return json(res, 200, { ok: true });
  if (req.method === "GET" && url.pathname === "/__registro") {
    const email = url.searchParams.get("email");
    return json(res, 200, { make: make.filter((r) => r.cuerpo.email === email) });
  }
  if (req.method === "POST" && url.pathname === "/turnstile") return json(res, 200, { success: true });

  // Bandera del demo de voz (MAKE_DEMO_ESTADO_URL). Solo la usa demo-agente-voz.spec.ts, que corre en serie.
  if (req.method === "POST" && url.pathname === "/__demo-estado") {
    demoEstado = JSON.parse(texto);
    return json(res, 200, { ok: true });
  }
  if (req.method === "GET" && url.pathname === "/demo-estado") {
    if (demoEstado.demoraMs) await new Promise((r) => setTimeout(r, demoEstado.demoraMs));
    if (demoEstado.status !== 200) return json(res, demoEstado.status, { error: "falla simulada" });
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(demoEstado.cuerpo);
  }

  // Autorizaciones del saludo navideño. Solo la usa saludo-navidad.spec.ts, que corre en serie.
  if (req.method === "GET" && url.pathname === "/__saludo") return json(res, 200, { saludo });
  if (req.method === "POST" && url.pathname === "/__saludo-falla") {
    saludoFalla = JSON.parse(texto).falla === true;
    return json(res, 200, { ok: true });
  }
  if (req.method === "POST" && url.pathname === "/__saludo-estado") {
    saludoEstado = JSON.parse(texto).enabled === true;
    return json(res, 200, { ok: true });
  }
  if (req.method === "GET" && url.pathname.startsWith("/v0/")) {
    if (req.headers.authorization !== "Bearer token-airtable-de-prueba") return json(res, 401, { error: "AUTHENTICATION_REQUIRED" });
    const formula = url.searchParams.get("filterByFormula") ?? "";
    const records = formula.includes("'m4r9t2qx5w'") ? [{ id: "recPrueba", fields: { fldzALSJpwlYOac2g: "Empresa Airtable" } }] : [];
    return json(res, 200, { records });
  }
  if (req.method === "GET" && url.pathname === "/saludo-estado") return json(res, 200, { enabled: saludoEstado });
  if (req.method === "POST" && url.pathname === "/make-saludo") {
    if (saludoFalla) return json(res, 500, { error: "falla simulada" });
    saludo.push({ secreto: req.headers["x-ml-secret"] ?? null, cuerpo: JSON.parse(texto) });
    res.writeHead(200, { "Content-Type": "text/plain" });
    return res.end("Accepted");
  }

  if (req.method === "POST" && url.pathname === "/make") {
    const cuerpo = JSON.parse(texto);
    make.push({ secreto: req.headers["x-ml-secret"] ?? null, cuerpo });
    if (String(cuerpo.email).includes("falla-make")) return json(res, 500, { error: "falla simulada" });
    res.writeHead(200, { "Content-Type": "text/plain" });
    return res.end("Accepted");
  }

  json(res, 404, { error: "ruta no simulada" });
}).listen(PORT, () => console.log(`servicios simulados en :${PORT}`));

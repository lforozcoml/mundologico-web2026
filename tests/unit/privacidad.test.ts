import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { describe, test } from "node:test";
import { cookies } from "../../src/content/data/i18n/cookies.ts";
import { textosAgenteVoz } from "../../src/content/data/demo-agente-voz.ts";
import { politica, textoPolitica } from "../../src/content/data/privacidad.ts";
import { DATOS_SENTRY } from "../../src/lib/sentry-datos.ts";

const texto = textoPolitica();

describe("política de privacidad", () => {
  test("nombra a cada proveedor que recibe datos personales desde el sitio", () => {
    for (const p of ["ElevenLabs", "Sentry", "Make", "Google", "Vercel", "Cloudflare", "Facilito", "WhatsApp"]) {
      assert.ok(texto.includes(p), `falta ${p}`);
    }
  });

  test("cubre voz, grabación, transcripción y que la voz es opcional", () => {
    for (const p of [/grab/i, /transcri/i, /voz/i, /no estás obligad/i, /datos sensibles/i]) assert.match(texto, p);
  });

  test("tiene plazos de respuesta, queja ante la SIC y proceso para ejercer derechos", () => {
    assert.match(texto, /diez \(10\) días hábiles/);
    assert.match(texto, /quince \(15\) días hábiles/);
    assert.match(texto, /Superintendencia de Industria y Comercio/);
  });

  test("lo que falta se ve como pendiente y no se inventa", () => {
    for (const [campo, valor] of Object.entries(politica.porConfirmar)) {
      if (valor === null) assert.ok(texto.includes(`[Pendiente: ${campo}]`), campo);
    }
  });

  test("la dirección sale de DIRECCION_RESPONSABLE; vacía queda pendiente", () => {
    const pintar = (valor: string) =>
      execFileSync(
        process.execPath,
        ["--no-warnings", "--input-type=module", "-e", 'import("./src/content/data/privacidad.ts").then((m) => console.log(m.textoPolitica()))'],
        { env: { ...process.env, DIRECCION_RESPONSABLE: valor }, encoding: "utf8" },
      );
    assert.match(pintar("Calle Ficticia 1"), /Dirección: Calle Ficticia 1, Medellín, Colombia/);
    assert.match(pintar("  "), /Dirección: \[Pendiente: dirección física\]/);
  });

  test("sin raya larga", () => assert.ok(!texto.includes(String.fromCharCode(0x2014))));
});

describe("avisos", () => {
  test("el aviso de cookies menciona la grabación, también en la versión corta", () => {
    assert.match(cookies.es.categorias.analytics.desc, /Sentry/);
    assert.match(cookies.en.categorias.analytics.desc, /Sentry/);
    for (const t of [cookies.es.compacto, cookies.es.texto]) assert.match(t, /graba/);
    for (const t of [cookies.en.compacto, cookies.en.texto]) assert.match(t, /record/);
  });

  test("el aviso de voz dice quién responde, qué proveedor interviene y para qué se usan nombre y correo", () => {
    const es = textosAgenteVoz.es.aviso.antesDelEnlace;
    const en = textosAgenteVoz.en.aviso.antesDelEnlace;
    for (const p of [/Mundo Lógico/, /ElevenLabs/, /nombre y correo/, /autorizas/]) assert.match(es, p);
    for (const p of [/Mundo Lógico/, /ElevenLabs/, /name and email/, /you authorize/]) assert.match(en, p);
  });
});

test("Sentry no recoge cuerpos, cookies, parámetros de URL ni datos del usuario", () => {
  assert.deepEqual(DATOS_SENTRY, { userInfo: false, cookies: false, urlQueryParams: false, httpBodies: [] });
});

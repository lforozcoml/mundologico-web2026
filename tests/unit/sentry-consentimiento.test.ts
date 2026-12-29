import assert from "node:assert/strict";
import { test } from "node:test";
import { cookies } from "../../src/content/data/i18n/cookies.ts";
import { DATOS_SENTRY } from "../../src/lib/sentry-datos.ts";

test("el aviso de cookies menciona la grabación, también en la versión corta", () => {
  assert.match(cookies.es.categorias.analytics.desc, /Sentry/);
  assert.match(cookies.en.categorias.analytics.desc, /Sentry/);
  for (const t of [cookies.es.compacto, cookies.es.texto]) assert.match(t, /graba/);
  for (const t of [cookies.en.compacto, cookies.en.texto]) assert.match(t, /record/);
});

test("Sentry no recoge cuerpos, cookies, parámetros de URL ni datos del usuario", () => {
  assert.deepEqual(DATOS_SENTRY, { userInfo: false, cookies: false, urlQueryParams: false, httpBodies: [] });
});

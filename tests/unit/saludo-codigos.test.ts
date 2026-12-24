import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { empresaValida, leerMapaCodigos, resolverCodigo, resolverCodigoConRespaldo } from "../../src/lib/saludo-codigos.ts";
import { CAMPO_EMPRESA, empresaDeRespuesta, urlBusqueda } from "../../src/lib/saludo-airtable.ts";
import { conEmpresa, textosSaludo } from "../../src/content/data/saludo-navidad.ts";

describe("códigos opacos del saludo (?t=)", () => {
  const { mapa } = leerMapaCodigos('{"k7f3q2ab":"Autollantas","p9x2m4zz":"Peña & Cía. S.A.S."}');

  test("resuelve un código válido a su empresa", () => {
    assert.deepEqual(resolverCodigo("k7f3q2ab", mapa), { tipo: "valido", codigo: "k7f3q2ab", empresa: "Autollantas" });
    assert.equal(resolverCodigo("p9x2m4zz", mapa).tipo, "valido");
  });

  test("sin código es el saludo genérico", () => {
    for (const v of [undefined, null, ""]) assert.deepEqual(resolverCodigo(v, mapa), { tipo: "sin-codigo" });
  });

  test("códigos con formato malo o que no existen son inválidos", () => {
    for (const v of ["K7F3Q2AB", "abc", "k7f3q2ab-", "a".repeat(13), "<script>", "zzzzzzzz", 123, ["k7f3q2ab"]]) {
      assert.deepEqual(resolverCodigo(v, mapa), { tipo: "invalido" }, String(v));
    }
  });

  test("el mapa descarta entradas malas y nunca lanza", () => {
    const r = leerMapaCodigos('{"k7f3q2ab":"Bien","MAL":"Empresa","abcdefgh":"<b>x</b>","abcdefgi":"a@b.co"}');
    assert.equal(r.mapa.size, 1);
    assert.equal(r.descartadas, 3);
    assert.equal(leerMapaCodigos("no es json").jsonInvalido, true);
    assert.equal(leerMapaCodigos("[1,2]").jsonInvalido, true);
    assert.equal(leerMapaCodigos(undefined).mapa.size, 0);
  });

  test("valida nombres de empresa", () => {
    assert.equal(empresaValida("  Logística   Medellín "), "Logística Medellín");
    assert.equal(empresaValida("x".repeat(61)), null);
    assert.equal(empresaValida("{{system}}"), null);
  });

  test("los textos con {empresa} se completan y no traen raya larga", () => {
    assert.equal(conEmpresa(textosSaludo.titulo, "Empresa Prueba"), "¡Feliz Navidad, equipo de Empresa Prueba!");
    assert.ok(!JSON.stringify(textosSaludo).includes(String.fromCharCode(0x2014)));
  });
});

describe("códigos del saludo en Airtable", () => {
  const { mapa } = leerMapaCodigos('{"k7f3q2ab":"Empresa Fija"}');

  test("el mapa fijo gana y no consulta Airtable", async () => {
    let consultas = 0;
    const r = await resolverCodigoConRespaldo("k7f3q2ab", mapa, async () => (consultas++, "Otra"));
    assert.deepEqual(r, { tipo: "valido", codigo: "k7f3q2ab", empresa: "Empresa Fija" });
    assert.equal(consultas, 0);
  });

  test("si no está en el mapa, usa Airtable y valida el nombre", async () => {
    assert.deepEqual(await resolverCodigoConRespaldo("m4r9t2qx5w", mapa, async () => "  Peña   & Cía. "), {
      tipo: "valido",
      codigo: "m4r9t2qx5w",
      empresa: "Peña & Cía.",
    });
    assert.equal((await resolverCodigoConRespaldo("m4r9t2qx5w", mapa, async () => "<script>")).tipo, "invalido");
    assert.equal((await resolverCodigoConRespaldo("m4r9t2qx5w", mapa, async () => null)).tipo, "invalido");
  });

  test("códigos con formato inválido nunca llegan a Airtable", async () => {
    let consultas = 0;
    for (const t of ["x'),TRUE()", "ABCDEFGH", "corto", 123, undefined]) {
      await resolverCodigoConRespaldo(t, mapa, async () => (consultas++, "X"));
    }
    assert.equal(consultas, 0);
  });

  test("arma la búsqueda solo de códigos activos y lee Empresa por ID de campo", () => {
    const url = new URL(urlBusqueda("m4r9t2qx5w"));
    assert.equal(url.searchParams.get("filterByFormula"), "AND({Código}='m4r9t2qx5w',{Activo})");
    assert.equal(url.searchParams.get("maxRecords"), "1");
    assert.equal(empresaDeRespuesta({ records: [{ fields: { [CAMPO_EMPRESA]: "Formex" } }] }), "Formex");
    assert.equal(empresaDeRespuesta({ records: [] }), null);
    assert.equal(empresaDeRespuesta("basura"), null);
  });
});

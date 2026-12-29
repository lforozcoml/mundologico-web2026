import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { CIERRE_SALUDO, instanteCierre, saludoCerrado } from "../../src/lib/saludo-cierre.ts";
import { textosSaludoPorIdioma } from "../../src/content/data/saludo-navidad.ts";

describe("cierre del saludo navideño", () => {
  test("abierto todo el festivo de Reyes en Colombia, cerrado desde la medianoche siguiente", () => {
    assert.equal(saludoCerrado(undefined, Date.parse("2027-01-11T23:59:59-05:00")), false);
    assert.equal(saludoCerrado(undefined, Date.parse("2027-01-12T00:00:00-05:00")), true);
  });

  test("SALUDO_CIERRE cambia la fecha", () => {
    assert.equal(saludoCerrado("2027-01-07T00:00:00-05:00", Date.parse("2027-01-08T00:00:00-05:00")), true);
  });

  test("un valor inválido o sin zona horaria usa la fecha por defecto", () => {
    for (const v of [undefined, "", "mañana", "2027-01-07", "2027-01-07T00:00:00", "2027-99-07T00:00:00Z"]) {
      assert.equal(instanteCierre(v), Date.parse(CIERRE_SALUDO), String(v));
    }
  });

  test("los textos de cierre no hablan de Navidad como algo vigente ni invitan a reintentar", () => {
    for (const tx of Object.values(textosSaludoPorIdioma)) {
      assert.doesNotMatch(JSON.stringify(tx.cierre), /feliz navidad|merry christmas|más tarde|later|\u2014/i);
    }
  });
});

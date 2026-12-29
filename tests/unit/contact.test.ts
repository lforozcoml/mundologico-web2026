import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  CONTACT_LIMITS,
  HONEYPOT_FIELD,
  INTERESES,
  MENSAJE_TARJETA,
  MIN_FILL_MS,
  camposDesdeTarjeta,
  fuenteParaMake,
  interesDesdeParam,
  normalizarPagina,
  MENSAJE_DEMOS,
  partirNombre,
  telefonoAE164,
  validateContact,
} from "../../src/lib/contact.ts";

/** Envío válido de base. Cada test cambia solo lo que prueba. */
function envio(cambios: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    nombre: "Ana",
    apellidos: "Gómez",
    empresa: "Tienda Prueba",
    email: "Ana@Ejemplo.com",
    telefono: "+57 (300) 123-4567",
    interes: "E-commerce en Shopify",
    mensaje: "Quiero conectar mi tienda con la facturación.",
    origen: "nfc",
    consentimiento: true,
    [HONEYPOT_FIELD]: "",
    elapsedMs: MIN_FILL_MS + 500,
    turnstileToken: "token",
    ...cambios,
  };
}

function kind(cambios: Record<string, unknown>) {
  return validateContact(envio(cambios)).kind;
}

describe("validateContact", () => {
  test("envío válido devuelve los datos normalizados", () => {
    const r = validateContact(envio());
    assert.equal(r.kind, "ok");
    if (r.kind !== "ok") return;
    assert.equal(r.data.email, "ana@ejemplo.com");
    assert.equal(r.data.fuente, "nfc");
    assert.equal(r.data.consentimiento, true);
    assert.equal(r.data.telefono, "+57 (300) 123-4567");
  });

  test("todas las opciones de interés son válidas", () => {
    for (const interes of INTERESES) assert.equal(kind({ interes }), "ok", interes);
  });

  test("interés fuera de la lista es invalid, no spam", () => {
    for (const interes of ["Llamada de 20 minutos", "Diagnóstico gratuito", "Atención al cliente", "", "otro", 42]) {
      assert.equal(kind({ interes }), "invalid", String(interes));
    }
  });

  test("teléfono vacío o ausente es válido", () => {
    assert.equal(kind({ telefono: "" }), "ok");
    assert.equal(kind({ telefono: undefined }), "ok");
  });

  test("teléfono inválido", () => {
    for (const telefono of ["123456", "300 abc 4567", "+57 300 123 4567 ext 2", "1".repeat(31), "+++---()  "]) {
      assert.equal(kind({ telefono }), "invalid", telefono);
    }
  });

  test("sin consentimiento es invalid; solo vale true", () => {
    for (const consentimiento of [false, undefined, "true", 1]) {
      assert.equal(kind({ consentimiento }), "invalid", String(consentimiento));
    }
  });

  test("origen fuera de la lista o ausente cae a web", () => {
    for (const origen of ["instagram", "", undefined, "nfc2", 7]) {
      const r = validateContact(envio({ origen }));
      assert.equal(r.kind, "ok");
      if (r.kind === "ok") assert.equal(r.data.fuente, "web", String(origen));
    }
  });

  test("orígenes permitidos se conservan", () => {
    for (const origen of ["web", "nfc", "qr", "rueda-2026-11", " NFC ", "QR"]) {
      const r = validateContact(envio({ origen }));
      assert.equal(r.kind === "ok" && r.data.fuente, origen.trim().toLowerCase());
    }
  });

  describe("spam (comportamiento existente)", () => {
    test("honeypot lleno", () => assert.deepEqual(validateContact(envio({ [HONEYPOT_FIELD]: "x" })), { kind: "spam", reason: "honeypot" }));
    test("envío demasiado rápido", () => assert.equal(kind({ elapsedMs: MIN_FILL_MS - 1 }), "spam"));
    test("elapsedMs ausente", () => assert.equal(kind({ elapsedMs: undefined }), "spam"));
    test("enlace en el nombre", () => assert.equal(kind({ nombre: "http://spam.com" }), "spam"));
    test("más de 2 enlaces en el mensaje", () =>
      assert.equal(kind({ mensaje: "mira http://a.com http://b.com www.c.com" }), "spam"));
    test("2 enlaces en el mensaje no es spam", () => assert.equal(kind({ mensaje: "mira http://a.com y www.b.com" }), "ok"));
  });

  test("validaciones existentes siguen igual", () => {
    assert.equal(kind({ email: "no-es-email" }), "invalid");
    assert.equal(kind({ mensaje: "corto" }), "invalid");
    assert.equal(kind({ nombre: "" }), "invalid");
    assert.equal(kind({ turnstileToken: "" }), "invalid");
    assert.equal(validateContact(null).kind, "invalid");
  });
});

describe("consentimientoComercial", () => {
  test("solo true exacto cuenta como true; lo demás queda en false sin rechazar el envío", () => {
    const casos: [unknown, boolean][] = [
      [true, true], [false, false], [undefined, false], ["true", false], [1, false], [null, false],
    ];
    for (const [consentimientoComercial, esperado] of casos) {
      const r = validateContact(envio({ consentimientoComercial }));
      assert.equal(r.kind, "ok", String(consentimientoComercial));
      if (r.kind === "ok") assert.equal(r.data.consentimientoComercial, esperado, String(consentimientoComercial));
    }
  });

  test("no reemplaza la autorización obligatoria", () => {
    assert.equal(kind({ consentimiento: false, consentimientoComercial: true }), "invalid");
  });
});

describe("telefonoAE164", () => {
  const casos: [string, string, "es" | "en", string][] = [
    ["celular colombiano sin +57", "300 123 4567", "es", "+573001234567"],
    ["celular colombiano con +57", "+57 (300) 123-4567", "es", "+573001234567"],
    ["celular colombiano con 57 sin +", "57 300 123 4567", "es", "+573001234567"],
    ["número de EE.UU. con +1", "+1 (415) 555-0123", "en", "+14155550123"],
    ["número de EE.UU. con +1 en la página en español", "+1 415 555 0123", "es", "+14155550123"],
    ["10 dígitos en inglés: no se adivina el país", "3001234567", "en", ""],
    ["57 sin + en inglés: no se adivina el país", "573001234567", "en", ""],
    ["fijo sin indicativo", "604 123 4567", "es", ""],
    ["fijo local de 7 dígitos", "123 4567", "es", ""],
    ["vacío", "", "es", ""],
    ["+ seguido de 0", "+0573001234567", "es", ""],
    ["+ con menos de 8 dígitos", "+1234567", "es", ""],
    ["+ con 8 dígitos", "+12345678", "es", "+12345678"],
    ["+ con 15 dígitos", "+123456789012345", "es", "+123456789012345"],
    ["+ con más de 15 dígitos", "+1234567890123456", "es", ""],
    ["más de un +", "+57+3001234567", "es", ""],
  ];
  for (const [nombre, telefono, idioma, esperado] of casos) {
    test(nombre, () => assert.equal(telefonoAE164(telefono, idioma), esperado));
  }

  test("el teléfono original se conserva tal como lo escribió la persona", () => {
    const r = validateContact(envio({ telefono: "300 123-4567" }));
    assert.equal(r.kind === "ok" && r.data.telefono, "300 123-4567");
  });
});

describe("idioma", () => {
  test("es y en se conservan", () => {
    for (const idioma of ["es", "en", " EN "]) {
      const r = validateContact(envio({ idioma }));
      assert.equal(r.kind === "ok" && r.data.idioma, idioma.trim().toLowerCase());
    }
  });

  test("ausente o fuera de la lista cae a es, sin rechazar el envío", () => {
    for (const idioma of [undefined, "", "fr", "english", 1, null]) {
      const r = validateContact(envio({ idioma }));
      assert.equal(r.kind, "ok", String(idioma));
      if (r.kind === "ok") assert.equal(r.data.idioma, "es");
    }
  });
});

describe("envío desde la tarjeta", () => {
  test("partirNombre: primera palabra al nombre, el resto a apellidos", () => {
    assert.deepEqual(partirNombre("Ana María Gómez Ruiz"), { nombre: "Ana", apellidos: "María Gómez Ruiz" });
    assert.deepEqual(partirNombre("  Ana   Gómez  "), { nombre: "Ana", apellidos: "Gómez" });
    assert.deepEqual(partirNombre("Ana"), { nombre: "Ana", apellidos: "-" });
  });

  test("con solo nombre y correo pasa la validación del servidor", () => {
    const campos = camposDesdeTarjeta({ nombreCompleto: "Ana", email: "ana@ejemplo.com", telefono: "", mensaje: "" });
    assert.deepEqual(campos, {
      nombre: "Ana",
      apellidos: "-",
      empresa: "",
      email: "ana@ejemplo.com",
      telefono: "",
      interes: "Otro",
      mensaje: MENSAJE_TARJETA,
    });
    const r = validateContact(envio({ ...campos, origen: "qr", idioma: "en" }));
    assert.equal(r.kind, "ok");
    if (r.kind === "ok") {
      assert.equal(r.data.fuente, "qr");
      assert.equal(r.data.idioma, "en");
    }
  });

  test("un mensaje corto de la persona va después del mensaje fijo y no falla por longitud", () => {
    const campos = camposDesdeTarjeta({ nombreCompleto: "Ana Gómez", email: "a@b.co", telefono: "", mensaje: " Hola " });
    assert.equal(campos.mensaje, `${MENSAJE_TARJETA}: Hola`);
    assert.equal(validateContact(envio(campos)).kind, "ok");
  });

  test("el interés de la tarjeta es un valor existente de INTERESES", () => {
    const campos = camposDesdeTarjeta({ nombreCompleto: "Ana", email: "a@b.co", telefono: "", mensaje: "" });
    assert.ok((INTERESES as readonly string[]).includes(campos.interes));
  });

  test("la validación del formulario principal sigue exigiendo apellidos y mensaje", () => {
    assert.equal(kind({ apellidos: "" }), "invalid");
    assert.equal(kind({ mensaje: "x".repeat(CONTACT_LIMITS.mensajeMin - 1) }), "invalid");
  });
});

describe("página en la fuente", () => {
  test("el slug con formato válido se conserva en minúsculas", () => {
    const r = validateContact(envio({ pagina: " Federico-Orozco " }));
    assert.equal(r.kind === "ok" && r.data.pagina, "federico-orozco");
  });

  test("sin tarjeta, o con un valor que no es slug, queda null sin rechazar el envío", () => {
    for (const pagina of [undefined, "", "../admin", "a b", "x".repeat(61), 7, "-federico"]) {
      const r = validateContact(envio({ pagina }));
      assert.equal(r.kind, "ok", String(pagina));
      if (r.kind === "ok") assert.equal(r.data.pagina, null, String(pagina));
    }
    assert.equal(normalizarPagina(null), null);
  });

  test("fuenteParaMake agrega la tarjeta solo si viene", () => {
    assert.equal(fuenteParaMake("nfc", "federico-orozco"), "nfc / federico-orozco");
    assert.equal(fuenteParaMake("web", null), "web");
    assert.equal(fuenteParaMake("rueda-2026-11", "demos-ml"), "rueda-2026-11 / demos-ml");
  });
});

describe("?interes= y captura de /demos-ml", () => {
  test("diagnostico preselecciona el valor existente de INTERESES", () => {
    assert.equal(interesDesdeParam("diagnostico"), "Diagnóstico de automatización");
    assert.equal(interesDesdeParam(" Diagnostico "), "Diagnóstico de automatización");
    assert.ok((INTERESES as readonly string[]).includes(interesDesdeParam("diagnostico")!));
  });

  test("un ?interes= desconocido no preselecciona nada", () => {
    for (const v of [undefined, "", "otro", "toString", "__proto__", 3]) assert.equal(interesDesdeParam(v), null, String(v));
  });

  test("la captura de demos manda su mensaje y el interés elegido, y pasa la validación", () => {
    const campos = camposDesdeTarjeta({
      nombreCompleto: "Ana Gómez", email: "a@b.co", telefono: "", mensaje: "",
      interes: "Diagnóstico de automatización", mensajeBase: MENSAJE_DEMOS,
    });
    assert.equal(campos.mensaje, MENSAJE_DEMOS);
    assert.equal(campos.interes, "Diagnóstico de automatización");
    const r = validateContact(envio({ ...campos, pagina: "demos-ml", origen: "rueda-2026-11" }));
    assert.equal(r.kind === "ok" && fuenteParaMake(r.data.fuente, r.data.pagina), "rueda-2026-11 / demos-ml");
  });
});

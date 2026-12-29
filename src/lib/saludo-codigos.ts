/**
 * Códigos opacos del saludo navideño (/demos-ml/saludo?t=<codigo>).
 *
 * La URL nunca lleva el nombre de la empresa: lleva un código aleatorio, y el mapa
 * código -> empresa vive solo en el servidor, en SALUDO_CODIGOS (JSON). Así nadie
 * puede poner un nombre inventado en boca del agente, y los enlaces reenviados no
 * dejan el nombre del cliente a la vista.
 *
 * Falla seguro: variable ausente, JSON inválido o entradas que no cumplen las reglas
 * se descartan, y la página usa el saludo genérico.
 *
 * Sin imports de runtime para que los tests unitarios la carguen con Node.
 */

/** 8 a 12 caracteres en minúscula y dígitos. */
export const CODIGO_RE = /^[a-z0-9]{8,12}$/;

const EMPRESA_MAX = 60;
/** Letras (con tildes y ñ), números, espacios y . , ' - & ( ) */
const EMPRESA_RE = /^[\p{L}\p{M}\p{N} .,'&()-]+$/u;

export type MapaCodigos = ReadonlyMap<string, string>;

export function empresaValida(valor: unknown): string | null {
  if (typeof valor !== "string") return null;
  const limpio = valor.normalize("NFC").replace(/\s+/g, " ").trim();
  if (!limpio || limpio.length > EMPRESA_MAX || !EMPRESA_RE.test(limpio)) return null;
  return limpio;
}

export type ResultadoMapa = { mapa: MapaCodigos; descartadas: number; jsonInvalido: boolean };

/** Lee SALUDO_CODIGOS. Nunca lanza. */
export function leerMapaCodigos(crudo: string | undefined): ResultadoMapa {
  const vacio: ResultadoMapa = { mapa: new Map(), descartadas: 0, jsonInvalido: false };
  if (!crudo?.trim()) return vacio;

  let datos: unknown;
  try {
    datos = JSON.parse(crudo);
  } catch {
    return { ...vacio, jsonInvalido: true };
  }
  if (typeof datos !== "object" || datos === null || Array.isArray(datos)) return { ...vacio, jsonInvalido: true };

  const mapa = new Map<string, string>();
  let descartadas = 0;
  for (const [codigo, empresa] of Object.entries(datos)) {
    const e = empresaValida(empresa);
    if (CODIGO_RE.test(codigo) && e) mapa.set(codigo, e);
    else descartadas++;
  }
  return { mapa, descartadas, jsonInvalido: false };
}

export type ResolucionCodigo =
  | { tipo: "valido"; codigo: string; empresa: string }
  | { tipo: "sin-codigo" }
  | { tipo: "invalido" };

/** Resuelve ?t= contra el mapa. El código solo se devuelve si existe en el mapa. */
export function resolverCodigo(t: unknown, mapa: MapaCodigos): ResolucionCodigo {
  if (t === undefined || t === null || t === "") return { tipo: "sin-codigo" };
  if (typeof t !== "string" || !CODIGO_RE.test(t)) return { tipo: "invalido" };
  const empresa = mapa.get(t);
  return empresa ? { tipo: "valido", codigo: t, empresa } : { tipo: "invalido" };
}

/**
 * Igual que resolverCodigo, pero si el código no está en el mapa fijo lo busca afuera
 * (Airtable). `buscar` devuelve el valor crudo de Empresa; aquí se valida igual que el mapa.
 */
export async function resolverCodigoConRespaldo(
  t: unknown,
  mapa: MapaCodigos,
  buscar: (codigo: string) => Promise<unknown>,
): Promise<ResolucionCodigo> {
  const r = resolverCodigo(t, mapa);
  if (r.tipo !== "invalido" || typeof t !== "string" || !CODIGO_RE.test(t)) return r;
  const empresa = empresaValida(await buscar(t));
  return empresa ? { tipo: "valido", codigo: t, empresa } : { tipo: "invalido" };
}

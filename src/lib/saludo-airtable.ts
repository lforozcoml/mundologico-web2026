/**
 * Códigos del saludo navideño guardados en Airtable (tabla "Saludo · Códigos").
 *
 * Federico agrega, cambia o apaga códigos en Airtable sin volver a desplegar. La página
 * busca primero en SALUDO_CODIGOS (respaldo fijo en Vercel) y, si el código no está ahí,
 * consulta Airtable con un token de solo lectura (AIRTABLE_SALUDO_TOKEN).
 *
 * Falla seguro: sin token, con error, demora o respuesta rara, el código cuenta como
 * no encontrado y la página muestra el saludo genérico. El código ya pasó CODIGO_RE
 * ([a-z0-9]) antes de llegar aquí, así que no puede romper la fórmula de búsqueda.
 *
 * Sin imports de runtime para que los tests unitarios la carguen con Node.
 */

/** Base "Seguimiento de Proyectos" y tabla "Saludo · Códigos". No son secretos: sin token no sirven. */
export const AIRTABLE_SALUDO_BASE = "appTxZRcXs1odVoLM";
export const AIRTABLE_SALUDO_TABLA = "tblUSxxmYeskKmjVa";
/** Campo Empresa. La fórmula usa los nombres de campo; la respuesta, los IDs. */
export const CAMPO_EMPRESA = "fldzALSJpwlYOac2g";

/** Respuesta en caché del servidor: un código nuevo o apagado se nota en máximo 5 minutos. */
export const REVALIDAR_SEGUNDOS = 300;
const TIEMPO_MAXIMO_MS = 2500;

export function urlBusqueda(codigo: string, api = "https://api.airtable.com"): string {
  const q = new URLSearchParams({
    filterByFormula: `AND({Código}='${codigo}',{Activo})`,
    maxRecords: "1",
    returnFieldsByFieldId: "true",
    "fields[]": CAMPO_EMPRESA,
  });
  return `${api}/v0/${AIRTABLE_SALUDO_BASE}/${AIRTABLE_SALUDO_TABLA}?${q}`;
}

/** Saca el texto de Empresa de la respuesta de Airtable. Nunca lanza. */
export function empresaDeRespuesta(datos: unknown): unknown {
  if (typeof datos !== "object" || datos === null) return null;
  const registros = (datos as { records?: unknown }).records;
  if (!Array.isArray(registros) || registros.length === 0) return null;
  const campos = (registros[0] as { fields?: unknown })?.fields;
  if (typeof campos !== "object" || campos === null) return null;
  return (campos as Record<string, unknown>)[CAMPO_EMPRESA] ?? null;
}

export type BusquedaAirtable = { empresa: unknown; motivo?: "sin-token" | "http" | "red" };

/** Busca un código activo en Airtable. Devuelve el valor crudo de Empresa: quien llama lo valida. */
export async function buscarCodigoAirtable(codigo: string, entorno: NodeJS.ProcessEnv = process.env): Promise<BusquedaAirtable> {
  const token = entorno.AIRTABLE_SALUDO_TOKEN?.trim();
  if (!token) return { empresa: null, motivo: "sin-token" };
  try {
    const res = await fetch(urlBusqueda(codigo, entorno.AIRTABLE_SALUDO_API_URL?.trim() || undefined), {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(TIEMPO_MAXIMO_MS),
      next: { revalidate: REVALIDAR_SEGUNDOS },
    });
    if (!res.ok) return { empresa: null, motivo: "http" };
    return { empresa: empresaDeRespuesta(await res.json()) };
  } catch {
    return { empresa: null, motivo: "red" };
  }
}

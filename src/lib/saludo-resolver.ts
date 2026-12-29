import "server-only";
import { leerMapaCodigos, resolverCodigoConRespaldo, type ResolucionCodigo } from "@/lib/saludo-codigos";
import { buscarCodigoAirtable } from "@/lib/saludo-airtable";
import { log } from "@/lib/log";

/**
 * Resuelve ?t= del saludo: primero SALUDO_CODIGOS (respaldo fijo), luego la tabla de
 * Airtable. Nunca pone el código ni la empresa en los logs.
 */
export async function resolverEmpresaSaludo(t: unknown): Promise<ResolucionCodigo> {
  const { mapa, descartadas, jsonInvalido } = leerMapaCodigos(process.env.SALUDO_CODIGOS);
  if (jsonInvalido) log.error("saludo_codigos_json_invalido");
  if (descartadas > 0) log.warn("saludo_codigos_descartados", { descartadas });
  return resolverCodigoConRespaldo(t, mapa, async (codigo) => {
    const r = await buscarCodigoAirtable(codigo);
    if (r.motivo && r.motivo !== "sin-token") log.error("saludo_airtable_error", { motivo: r.motivo });
    return r.empresa;
  });
}

import { NextRequest, NextResponse } from "next/server";
import * as Sentry from "@sentry/nextjs";
import { log, motivoError } from "@/lib/log";
import { saludoCerrado } from "@/lib/saludo-cierre";
import { resolverEmpresaSaludo } from "@/lib/saludo-resolver";
import { VERSION_AVISO_POR_IDIOMA } from "@/content/data/saludo-navidad";

const VERSIONES_AVISO: readonly string[] = Object.values(VERSION_AVISO_POR_IDIOMA);

/**
 * Registro de la autorización del saludo navideño (Ley 1581): prueba de que la persona
 * tocó "Escuchar el saludo" (aviso corto bajo el botón) antes de hablar con el agente. Se reenvía a Make, que lo guarda.
 *
 * Falla cerrado: si no se puede registrar, el cliente no carga el widget. Sin prueba
 * de autorización no se graba ninguna conversación.
 *
 * No se guarda la IP. La empresa sale del servidor (SALUDO_CODIGOS o Airtable), nunca del cliente.
 */

const MAKE_TIMEOUT_MS = 8000;
const USER_AGENT_MAX = 300;

// Límite in-memory por IP: solo vive en una instancia caliente, es un freno básico.
const intentos = new Map<string, { count: number; resetAt: number }>();
const VENTANA_MS = 60_000;
const MAX_POR_VENTANA = 10;

function limitado(ip: string): boolean {
  const ahora = Date.now();
  const e = intentos.get(ip);
  if (!e || ahora > e.resetAt) {
    intentos.set(ip, { count: 1, resetAt: ahora + VENTANA_MS });
    return false;
  }
  if (e.count >= MAX_POR_VENTANA) return true;
  e.count++;
  return false;
}

type Cuerpo = { t: string | null; version: string; autoriza: true };

/** Valida el cuerpo. `t` puede faltar (saludo genérico). */
function validar(body: unknown): Cuerpo | null {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;
  if (b.autoriza !== true) return null;
  if (typeof b.version !== "string" || !VERSIONES_AVISO.includes(b.version)) return null;
  if (b.t !== undefined && b.t !== null && (typeof b.t !== "string" || b.t.length > 32)) return null;
  return { t: typeof b.t === "string" ? b.t : null, version: b.version, autoriza: true };
}

export async function POST(req: NextRequest) {
  // Una pestaña abierta antes del cierre no puede iniciar conversaciones nuevas.
  if (saludoCerrado()) return NextResponse.json({ error: "El saludo ya terminó" }, { status: 410 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? req.headers.get("x-real-ip") ?? "unknown";
  if (limitado(ip)) {
    return NextResponse.json({ error: "Demasiados intentos" }, { status: 429 });
  }

  const webhookUrl = process.env.MAKE_SALUDO_WEBHOOK_URL;
  if (!webhookUrl) {
    log.error("saludo.config_incompleta", { MAKE_SALUDO_WEBHOOK_URL: false, vercel_env: process.env.VERCEL_ENV });
    Sentry.captureMessage("saludo.config_incompleta", "error");
    return NextResponse.json({ error: "Configuración incompleta" }, { status: 500 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo inválido" }, { status: 400 });
  }
  const datos = validar(body);
  if (!datos) return NextResponse.json({ error: "Cuerpo inválido" }, { status: 422 });

  const resolucion = await resolverEmpresaSaludo(datos.t);
  const valido = resolucion.tipo === "valido";
  const payload = {
    tipo: "saludo_navidad_autorizacion",
    codigo: valido ? resolucion.codigo : null,
    empresa: valido ? resolucion.empresa : null,
    version_aviso: datos.version,
    aceptado_en: new Date().toISOString(),
    user_agent: (req.headers.get("user-agent") ?? "").slice(0, USER_AGENT_MAX),
  };

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (process.env.MAKE_WEBHOOK_SECRET) headers["x-ml-secret"] = process.env.MAKE_WEBHOOK_SECRET;

  let motivo: string | null = null;
  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(MAKE_TIMEOUT_MS),
    });
    if (!res.ok) motivo = `http-${res.status}`;
  } catch (err) {
    motivo = motivoError(err);
  }

  if (motivo) {
    log.error("saludo.make_error", { motivo, con_codigo: valido });
    Sentry.captureMessage(`saludo.make_error: ${motivo}`, "error");
    return NextResponse.json({ error: "No se pudo registrar" }, { status: 502 });
  }
  log.info("saludo.autorizado", { con_codigo: valido });
  return NextResponse.json({ ok: true }, { status: 200 });
}

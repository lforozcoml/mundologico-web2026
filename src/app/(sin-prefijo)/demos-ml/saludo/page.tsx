import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { pageMetadata } from "@/lib/metadata";
import { obtenerEstadoDemo } from "@/lib/demo-estado";
import { leerMapaCodigos, resolverCodigo } from "@/lib/saludo-codigos";
import { log } from "@/lib/log";
import { CALENDARIO_URL } from "@/content/data/site";
import { EMPRESA_GENERICA, RUTA_SALUDO, conEmpresa, textosSaludo as tx } from "@/content/data/saludo-navidad";
import { PesebreAnimado } from "@/components/demos/PesebreAnimado";
import { WidgetSaludo } from "@/components/demos/WidgetSaludo";

type Query = { t?: string | string[] };
type Props = { searchParams: Promise<Query> };

const AGENT_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;

function primero(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

/** Agente aparte del demo de Federico. Sale de la variable, nunca del código. */
function agentId(): string | null {
  const id = process.env.NEXT_PUBLIC_ELEVENLABS_SALUDO_AGENT_ID?.trim();
  return id && AGENT_ID_RE.test(id) ? id : null;
}

/** Empresa del código, sin poner nunca el código en los logs. */
function empresaDe(t: string | undefined): { codigo: string | null; empresa: string | null } {
  const { mapa, descartadas, jsonInvalido } = leerMapaCodigos(process.env.SALUDO_CODIGOS);
  if (jsonInvalido) log.error("saludo_codigos_json_invalido");
  if (descartadas > 0) log.warn("saludo_codigos_descartados", { descartadas });
  const r = resolverCodigo(t, mapa);
  if (r.tipo === "invalido") log.warn("saludo_codigo_invalido");
  return r.tipo === "valido" ? { codigo: r.codigo, empresa: r.empresa } : { codigo: null, empresa: null };
}

/** No listada: noindex en meta (aquí) y en cabecera (/demos-ml/:path* en next.config.ts). */
export const metadata: Metadata = {
  ...pageMetadata({ title: tx.metaTitulo, description: tx.metaDescripcion, path: RUTA_SALUDO }),
  robots: { index: false, follow: false },
};

const BOTON_PRIMARIO =
  "flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-mundo-blue px-6 text-center text-lg font-bold text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export default async function SaludoPage({ searchParams }: Props) {
  const { codigo, empresa } = empresaDe(primero((await searchParams).t));
  const titulo = empresa ? conEmpresa(tx.titulo, empresa) : tx.tituloGenerico;
  const agente = agentId();
  // Bandera propia (MAKE_SALUDO_ESTADO_URL) para prender el saludo sin prender el demo de Federico.
  // Si no está, usa la del demo.
  const bandera = await obtenerEstadoDemo({
    env: { MAKE_DEMO_ESTADO_URL: process.env.MAKE_SALUDO_ESTADO_URL ?? process.env.MAKE_DEMO_ESTADO_URL },
    alApagar: (motivo) => {
      if (motivo !== "bandera") log.warn("saludo_estado_apagado", { motivo });
    },
  });
  const prendido = bandera === "prendido" && agente !== null;
  if (bandera === "prendido" && !agente) log.warn("saludo_estado_apagado", { motivo: "sin-agente" });

  return (
    <main lang="es" className="flex-1 bg-mundo-dark pb-32 text-white" data-demo-estado={prendido ? "prendido" : "apagado"}>
      <div className="mx-auto flex max-w-xl flex-col px-4 pt-6">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex min-h-11 items-center" aria-label={tx.irAlSitio}>
            <Image src="/logo-mundologico-blanco.png" alt="Mundo Lógico" width={160} height={36} className="h-8 w-auto" priority />
          </Link>
          <p className="text-sm text-white/75">{tx.etiqueta}</p>
        </div>

        <PesebreAnimado className="mx-auto mt-2 h-auto w-44 sm:w-60" />

        <h1 className="mt-3 text-center text-2xl font-black leading-tight sm:text-4xl">
          {prendido ? titulo : tx.desactivado.titulo}
        </h1>
        <p className="mt-1 text-center text-base text-white/80 sm:text-lg">{prendido ? tx.subtitulo : tx.desactivado.texto}</p>

        {prendido && agente && (
          <div className="mt-4">
            <WidgetSaludo agentId={agente} codigo={codigo} empresa={empresa ?? EMPRESA_GENERICA} textos={tx} botonClase={BOTON_PRIMARIO} />
            <details className="mt-5 rounded-xl bg-white/10 px-4 py-3 text-base leading-relaxed text-white/90">
              <summary className="cursor-pointer font-semibold text-white">{tx.transcripcionTitulo}</summary>
              <p className="mt-2">{conEmpresa(tx.transcripcion, empresa ?? EMPRESA_GENERICA)}</p>
            </details>
          </div>
        )}

        <p className="mt-10 text-center text-sm text-white/75">{tx.pie}</p>
        <a
          href={CALENDARIO_URL}
          target="_blank"
          rel="noopener noreferrer"
          data-cta="saludo-agendar"
          className="mx-auto mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-white underline underline-offset-4"
        >
          <CalendarDays aria-hidden className="size-4" />
          {tx.agendar}
        </a>
      </div>
    </main>
  );
}

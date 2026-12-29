import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { obtenerEstadoDemo } from "@/lib/demo-estado";
import { resolverEmpresaSaludo } from "@/lib/saludo-resolver";
import { saludoCerrado } from "@/lib/saludo-cierre";
import { log } from "@/lib/log";
import { CALENDARIO_URL } from "@/content/data/site";
import {
  EMPRESA_GENERICA_POR_IDIOMA,
  RUTA_SALUDO,
  VERSION_AVISO_POR_IDIOMA,
  conEmpresa,
  idiomaSaludo,
  textosSaludoPorIdioma,
  type IdiomaSaludo,
} from "@/content/data/saludo-navidad";
import { PesebreAnimado } from "@/components/demos/PesebreAnimado";
import { CieloEstrellas, FirmamentoPesebre } from "@/components/demos/CieloEstrellas";
import { WidgetSaludo } from "@/components/demos/WidgetSaludo";
import { BotonAgendarSaludo } from "@/components/demos/BotonAgendarSaludo";
import { IdiomaDocumento } from "@/components/ui/IdiomaDocumento";

type Query = { t?: string | string[]; lang?: string | string[] };
type Props = { searchParams: Promise<Query> };

const AGENT_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;

function primero(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

/**
 * Agente aparte del demo de Federico. Sale de la variable, nunca del código.
 * En inglés es otro agente (primer mensaje y prompt en inglés): NEXT_PUBLIC_ELEVENLABS_SALUDO_AGENT_ID_EN.
 * Se leen con nombre fijo para que Next los incruste en el build.
 */
function agentId(idioma: IdiomaSaludo): string | null {
  const id = (idioma === "en" ? process.env.NEXT_PUBLIC_ELEVENLABS_SALUDO_AGENT_ID_EN : process.env.NEXT_PUBLIC_ELEVENLABS_SALUDO_AGENT_ID)?.trim();
  return id && AGENT_ID_RE.test(id) ? id : null;
}

/** Empresa del código (SALUDO_CODIGOS o Airtable), sin poner nunca el código en los logs. */
async function empresaDe(t: string | undefined): Promise<{ codigo: string | null; empresa: string | null }> {
  const r = await resolverEmpresaSaludo(t);
  if (r.tipo === "invalido") log.warn("saludo_codigo_invalido");
  return r.tipo === "valido" ? { codigo: r.codigo, empresa: r.empresa } : { codigo: null, empresa: null };
}

/** No listada: noindex en meta (aquí) y en cabecera (/demos-ml/:path* en next.config.ts). */
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const tx = textosSaludoPorIdioma[idiomaSaludo(primero((await searchParams).lang))];
  const textos = saludoCerrado() ? tx.cierre : tx;
  return {
    ...pageMetadata({ title: textos.metaTitulo, description: textos.metaDescripcion, path: RUTA_SALUDO }),
    robots: { index: false, follow: false },
  };
}

const BOTON_PRIMARIO =
  "flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-mundo-blue px-6 text-center text-lg font-bold text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/**
 * Página de cierre. Los enlaces del correo siguen llegando aquí, así que la ruta no se borra.
 * No consulta la bandera, los códigos ni carga el agente.
 */
function SaludoCerrado({ idioma }: { idioma: IdiomaSaludo }) {
  const tx = textosSaludoPorIdioma[idioma];
  return (
    <main lang={idioma} className="relative flex-1 bg-mundo-dark pb-32 text-white" data-demo-estado="cerrado">
      <IdiomaDocumento idioma={idioma} />
      <CieloEstrellas />
      <div className="relative z-10 mx-auto flex max-w-xl flex-col px-4 pt-6">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex min-h-11 items-center" aria-label={tx.irAlSitio}>
            <Image src="/logo-mundologico-blanco.png" alt="Mundo Lógico" width={160} height={36} className="h-8 w-auto" priority />
          </Link>
        </div>
        <h1 className="mt-24 text-center text-3xl font-black leading-tight sm:text-4xl">{tx.cierre.titulo}</h1>
        <p className="mb-8 mt-4 text-center text-lg text-white/80">{tx.cierre.texto}</p>
        <a href={CALENDARIO_URL} target="_blank" rel="noopener noreferrer" data-cta="saludo-cierre-agendar" className={BOTON_PRIMARIO}>
          {tx.agendar}
        </a>
      </div>
    </main>
  );
}

export default async function SaludoPage({ searchParams }: Props) {
  const query = await searchParams;
  const idioma = idiomaSaludo(primero(query.lang));
  if (saludoCerrado()) return <SaludoCerrado idioma={idioma} />;
  const tx = textosSaludoPorIdioma[idioma];
  const generica = EMPRESA_GENERICA_POR_IDIOMA[idioma];
  const { codigo, empresa } = await empresaDe(primero(query.t));
  const titulo = empresa ? conEmpresa(tx.titulo, empresa) : tx.tituloGenerico;
  const agente = agentId(idioma);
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
    <main lang={idioma} className="relative flex-1 bg-mundo-dark pb-32 text-white" data-demo-estado={prendido ? "prendido" : "apagado"}>
      <IdiomaDocumento idioma={idioma} />
      <CieloEstrellas />
      <div className="relative z-10 mx-auto flex max-w-xl flex-col px-4 pt-6">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex min-h-11 items-center" aria-label={tx.irAlSitio}>
            <Image src="/logo-mundologico-blanco.png" alt="Mundo Lógico" width={160} height={36} className="h-8 w-auto" priority />
          </Link>
          <p className="text-sm text-white/75">{tx.etiqueta}</p>
        </div>

        <div className="relative mx-auto mt-1 w-72 sm:w-96">
          <FirmamentoPesebre />
          <PesebreAnimado className="relative h-auto w-full" />
        </div>

        <h1 className="mt-3 text-center text-2xl font-black leading-tight sm:text-4xl">
          {prendido ? titulo : tx.desactivado.titulo}
        </h1>
        <p className="mt-1 text-center text-base text-white/80 sm:text-lg">{prendido ? tx.subtitulo : tx.desactivado.texto}</p>

        {prendido && agente && (
          <div className="mt-4">
            <WidgetSaludo
              agentId={agente}
              codigo={codigo}
              empresa={empresa ?? generica}
              versionAviso={VERSION_AVISO_POR_IDIOMA[idioma]}
              nombreVisitante={idioma === "en" ? "visitor" : "visitante"}
              textos={tx}
              transcripcion={conEmpresa(tx.transcripcion, empresa ?? generica)}
              botonClase={BOTON_PRIMARIO}
            />
          </div>
        )}

        <p className="mt-10 text-center text-sm text-white/75">{tx.pie}</p>
        <BotonAgendarSaludo href={CALENDARIO_URL} texto={tx.agendar} textoResaltada={tx.agendaResaltada} />
      </div>
    </main>
  );
}

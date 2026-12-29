import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { idiomaDePagina } from "@/lib/i18n/servidor";
import Link from "next/link";
import Image from "next/image";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { politica, type BloquePolitica } from "@/content/data/privacidad";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacidad">): Promise<Metadata> {
  const idioma = await idiomaDePagina(params, "privacidad");
  return pageMetadata({
    title: politica.metaTitulo,
    description: politica.metaDescripcion,
    idioma,
    ruta: "privacidad",
  });
}

/** Resalta los "[Pendiente: ...]" para que nadie los pase por alto al revisar. */
function Texto({ children }: { children: string }) {
  return children.split(/(\[Pendiente: [^\]]+\])/).map((parte, i) =>
    parte.startsWith("[Pendiente: ") ? (
      <mark key={i} className="rounded bg-amber-200 px-1 font-bold text-mundo-dark">{parte}</mark>
    ) : (
      parte
    ),
  );
}

function Bloque({ bloque }: { bloque: BloquePolitica }) {
  if (bloque.tipo === "lista") {
    return (
      <ul className="flex flex-col gap-3">
        {bloque.items.map(({ titulo, texto }) => (
          <li key={titulo ?? texto} className="flex gap-3 items-start">
            <span aria-hidden className="text-mundo-blue font-bold text-lg flex-shrink-0 mt-0.5">→</span>
            <span className="text-[15px] text-gray-600 leading-relaxed">
              {titulo && <strong className="text-mundo-dark">{titulo}: </strong>}
              <Texto>{texto}</Texto>
            </span>
          </li>
        ))}
      </ul>
    );
  }
  if (bloque.tipo === "nota") {
    return (
      <p className="rounded-xl px-6 py-4 bg-white border border-gray-200 text-[14px] text-gray-600 leading-relaxed">
        <Texto>{bloque.texto}</Texto>
      </p>
    );
  }
  return (
    <p className="text-[15px] text-gray-600 leading-relaxed">
      <Texto>{bloque.texto}</Texto>
    </p>
  );
}

export default async function PrivacidadPage({ params }: PageProps<"/[lang]/privacidad">) {
  const idioma = await idiomaDePagina(params, "privacidad");
  const { responsable, cierre } = politica;
  return (
    <>
      <Header idioma={idioma} ruta="privacidad" />
      <main className="flex-1 pt-16">

        <section className="py-16 bg-white border-b border-gray-100">
          <div className="max-w-3xl mx-auto px-6">
            <Image src="/isotipo-separador.svg" alt="" width={26} height={26} className="mb-3" />
            <p className="text-[12px] font-extrabold uppercase tracking-widest text-gray-400 mb-3">{politica.etiqueta}</p>
            <h1 className="text-4xl md:text-5xl font-black text-mundo-dark leading-tight mb-4">{politica.titulo}</h1>
            <p className="text-[15px] text-gray-500"><Texto>{politica.normas}</Texto></p>
          </div>
        </section>

        <section className="py-16 bg-gray-50">
          <div className="max-w-3xl mx-auto px-6 flex flex-col gap-12">

            <div className="rounded-2xl p-7 border border-gray-200 bg-white">
              <p className="text-[12px] font-extrabold uppercase tracking-widest text-mundo-blue mb-3">{responsable.etiqueta}</p>
              <p className="text-[15px] font-bold text-mundo-dark mb-1">{responsable.nombre}</p>
              {responsable.lineas.map((linea) => (
                <p key={linea} className="text-[14px] text-gray-600 leading-relaxed"><Texto>{linea}</Texto></p>
              ))}
            </div>

            {politica.secciones.map((s) => (
              <div key={s.titulo}>
                <h2 className="text-[22px] font-extrabold text-mundo-dark mb-4 pb-3 border-b-2 border-gray-200">{s.titulo}</h2>
                <div className="flex flex-col gap-4">
                  {s.bloques.map((b, i) => <Bloque key={i} bloque={b} />)}
                </div>
              </div>
            ))}

            <div className="rounded-2xl p-8" style={{ background: "#23274C" }}>
              <p className="text-[12px] font-extrabold uppercase tracking-widest text-mundo-teal mb-3">{cierre.etiqueta}</p>
              <p className="text-[15px] text-white/75 leading-relaxed mb-6">{cierre.texto}</p>
              <Link href="/terminos" className="text-[14px] font-bold text-mundo-teal hover:underline">{cierre.enlace}</Link>
            </div>

          </div>
        </section>

      </main>
      <Footer idioma={idioma} />
    </>
  );
}

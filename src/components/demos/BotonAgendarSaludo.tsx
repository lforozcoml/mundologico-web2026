"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { pushDataLayer } from "@/lib/analytics";

/** Evento que dispara la herramienta de cliente `mostrar_agenda` del agente del saludo. */
export const EVENTO_MOSTRAR_AGENDA = "saludo:mostrar-agenda";

type Props = {
  href: string;
  texto: string;
  /** Aviso para lectores de pantalla cuando el agente señala el botón. */
  textoResaltada: string;
};

/**
 * Botón para agendar una reunión. Cuando el agente llama `mostrar_agenda`, el botón
 * se resalta y se desplaza a la vista. No abre ventanas solo: el cliente decide hacer clic.
 */
export function BotonAgendarSaludo({ href, texto, textoResaltada }: Props) {
  const [resaltado, setResaltado] = useState(false);
  const ref = useRef<HTMLAnchorElement>(null);
  const reducir = useReducedMotion();

  useEffect(() => {
    function alMostrar() {
      setResaltado(true);
      pushDataLayer({ event: "saludo_agenda_mostrada" });
      ref.current?.scrollIntoView({ behavior: reducir ? "auto" : "smooth", block: "center" });
    }
    window.addEventListener(EVENTO_MOSTRAR_AGENDA, alMostrar);
    return () => window.removeEventListener(EVENTO_MOSTRAR_AGENDA, alMostrar);
  }, [reducir]);

  const base = "mx-auto mt-2 inline-flex min-h-11 items-center gap-2 rounded-full px-5 font-semibold transition";
  const estilo = resaltado
    ? `bg-mundo-teal text-mundo-dark ring-4 ring-mundo-teal/40 ${reducir ? "" : "animate-pulse"}`
    : "text-white underline underline-offset-4";

  return (
    <>
      <a
        ref={ref}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        data-cta="saludo-agendar"
        data-resaltado={resaltado ? "true" : "false"}
        className={`${base} ${estilo}`}
      >
        <CalendarDays aria-hidden className="size-4" />
        {texto}
      </a>
      <p aria-live="polite" className="sr-only">
        {resaltado ? textoResaltada : ""}
      </p>
    </>
  );
}

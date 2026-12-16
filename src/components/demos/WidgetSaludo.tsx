"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { Mic } from "lucide-react";
import { pushDataLayer } from "@/lib/analytics";
import { WIDGET_SCRIPT_URL } from "@/content/data/demo-agente-voz";
import { VERSION_AVISO_SALUDO, type TextosSaludo } from "@/content/data/saludo-navidad";
import { EVENTO_MOSTRAR_AGENDA } from "@/components/demos/BotonAgendarSaludo";

type EventoLlamada = Event & { detail?: { config?: { clientTools?: Record<string, () => string> } } };

type Props = {
  agentId: string;
  /** Código opaco de la URL, o null para el saludo genérico. Nunca el nombre. */
  codigo: string | null;
  empresa: string;
  textos: Pick<TextosSaludo, "aviso" | "escuchar" | "cargando" | "listo" | "errorAutorizacion">;
  botonClase: string;
};

type Estado = "inicial" | "enviando" | "autorizado" | "error";

/**
 * Aviso de IA, voz clonada y grabación, casilla sin marcar y widget de ElevenLabs.
 * El botón queda deshabilitado hasta marcar la casilla. Al aceptar se registra la
 * autorización en /api/saludo/autorizacion; solo si queda registrada se carga el
 * widget y su script (falla cerrado). El widget flota en una esquina.
 */
export function WidgetSaludo({ agentId, codigo, empresa, textos, botonClase }: Props) {
  const [marcada, setMarcada] = useState(false);
  const [estado, setEstado] = useState<Estado>("inicial");
  const idAviso = useId();
  const idCasilla = useId();
  const contenedor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    pushDataLayer({ event: "saludo_vista" });
  }, []);

  // Herramienta de cliente `mostrar_agenda`: el agente la llama cuando el cliente quiere
  // una reunión. Solo resalta el botón de agendar; el agente no toma datos por voz.
  useEffect(() => {
    if (estado !== "autorizado") return;
    const widget = contenedor.current?.querySelector("elevenlabs-convai");
    if (!widget) return;
    function alLlamar(e: Event) {
      const detalle = (e as EventoLlamada).detail;
      if (!detalle?.config) return;
      detalle.config.clientTools = {
        mostrar_agenda: () => {
          window.dispatchEvent(new Event(EVENTO_MOSTRAR_AGENDA));
          return "El botón para agendar ya está resaltado en la página.";
        },
      };
    }
    widget.addEventListener("elevenlabs-convai:call", alLlamar);
    return () => widget.removeEventListener("elevenlabs-convai:call", alLlamar);
  }, [estado]);

  async function autorizar() {
    if (!marcada || estado === "enviando") return;
    setEstado("enviando");
    try {
      const res = await fetch("/api/saludo/autorizacion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ t: codigo, version: VERSION_AVISO_SALUDO, autoriza: true }),
      });
      if (!res.ok) throw new Error(`http-${res.status}`);
      setEstado("autorizado");
      pushDataLayer({ event: "saludo_autorizado" });
    } catch {
      setEstado("error");
    }
  }

  return (
    <div ref={contenedor}>
      <div id={idAviso} className="rounded-xl bg-white/10 px-4 py-3 text-sm leading-relaxed text-white/90">
        <p>
          {textos.aviso.antesDelEnlace}
          <Link href="/privacidad" className="font-semibold text-white underline underline-offset-4">
            {textos.aviso.enlace}
          </Link>
          {textos.aviso.despuesDelEnlace}
        </p>
        {estado !== "autorizado" && (
          <div className="mt-3 flex items-start gap-3">
            <input
              id={idCasilla}
              type="checkbox"
              checked={marcada}
              onChange={(e) => setMarcada(e.target.checked)}
              className="mt-1 size-5 shrink-0 accent-mundo-teal"
            />
            <label htmlFor={idCasilla} className="font-semibold text-white">
              {textos.aviso.casilla}
            </label>
          </div>
        )}
      </div>

      {estado === "autorizado" ? (
        <>
          <p role="status" className="mt-4 text-base font-semibold text-white">
            {textos.listo}
          </p>
          <elevenlabs-convai agent-id={agentId} dynamic-variables={JSON.stringify({ company_name: empresa, user_name: "visitante" })} />
          <Script src={WIDGET_SCRIPT_URL} strategy="afterInteractive" />
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={autorizar}
            disabled={!marcada || estado === "enviando"}
            aria-describedby={idAviso}
            data-cta="saludo-escuchar"
            className={`mt-4 ${botonClase} disabled:cursor-not-allowed disabled:opacity-50`}
          >
            <Mic aria-hidden className="size-5" />
            {estado === "enviando" ? textos.cargando : textos.escuchar}
          </button>
          {estado === "error" && (
            <p role="alert" className="mt-3 text-base font-semibold text-red-200">
              {textos.errorAutorizacion}
            </p>
          )}
        </>
      )}
    </div>
  );
}

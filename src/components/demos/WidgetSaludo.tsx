"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { Mic } from "lucide-react";
import { pushDataLayer } from "@/lib/analytics";
import { WIDGET_SCRIPT_URL } from "@/content/data/demo-agente-voz";
import { VERSION_AVISO_SALUDO, type TextosSaludo } from "@/content/data/saludo-navidad";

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

  useEffect(() => {
    pushDataLayer({ event: "saludo_vista" });
  }, []);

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
    <div>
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
          <elevenlabs-convai agent-id={agentId} dynamic-variables={JSON.stringify({ company_name: empresa })} />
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

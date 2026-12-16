"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { Mic, PhoneOff, RotateCcw } from "lucide-react";
import type { Conversation } from "@elevenlabs/client";
import { pushDataLayer } from "@/lib/analytics";
import { VERSION_AVISO_SALUDO, type TextosSaludo } from "@/content/data/saludo-navidad";
import { EVENTO_MOSTRAR_AGENDA } from "@/components/demos/BotonAgendarSaludo";

type Props = {
  agentId: string;
  /** Código opaco de la URL, o null para el saludo genérico. Nunca el nombre. */
  codigo: string | null;
  empresa: string;
  textos: Pick<
    TextosSaludo,
    | "aviso"
    | "escuchar"
    | "cargando"
    | "microfono"
    | "conectando"
    | "hablando"
    | "escuchando"
    | "terminar"
    | "terminada"
    | "otraVez"
    | "errorAutorizacion"
    | "errorMicrofono"
    | "errorLlamada"
    | "transcripcionTitulo"
  >;
  /** Texto del saludo con la empresa. Solo se muestra si no se puede escuchar. */
  transcripcion: string;
  botonClase: string;
};

type Estado =
  | "inicial"
  | "enviando"
  | "conectando"
  | "hablando"
  | "escuchando"
  | "terminada"
  | "error-autorizacion"
  | "error-microfono"
  | "error-llamada";

type Sesion = Awaited<ReturnType<typeof Conversation.startSession>>;

/** Pide el micrófono dentro del clic (gesto del usuario) y lo suelta: la sesión lo vuelve a abrir. */
async function permisoMicrofono(): Promise<boolean> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((t) => t.stop());
    return true;
  } catch {
    return false;
  }
}

/**
 * Aviso de IA, voz clonada y grabación, casilla sin marcar y un solo botón.
 * Al tocar "Escuchar el saludo": pide el micrófono, registra la autorización en
 * /api/saludo/autorizacion y, solo si quedó registrada, abre la conversación con el
 * agente (falla cerrado). La herramienta de cliente `mostrar_agenda` resalta el
 * botón de agendar.
 */
export function WidgetSaludo({ agentId, codigo, empresa, textos, transcripcion, botonClase }: Props) {
  const [marcada, setMarcada] = useState(false);
  const [estado, setEstado] = useState<Estado>("inicial");
  const [autorizado, setAutorizado] = useState(false);
  /** Motivo técnico que devuelve ElevenLabs cuando la conexión falla. Ayuda a diagnosticar. */
  const [detalle, setDetalle] = useState("");
  const sesion = useRef<Sesion | null>(null);
  const idAviso = useId();
  const idCasilla = useId();

  useEffect(() => {
    pushDataLayer({ event: "saludo_vista" });
    return () => {
      void sesion.current?.endSession();
    };
  }, []);

  async function registrarAutorizacion(): Promise<boolean> {
    try {
      const res = await fetch("/api/saludo/autorizacion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ t: codigo, version: VERSION_AVISO_SALUDO, autoriza: true }),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  async function escuchar() {
    if (!marcada || ["enviando", "conectando", "hablando", "escuchando"].includes(estado)) return;
    setEstado("enviando");

    if (!(await permisoMicrofono())) {
      setEstado("error-microfono");
      pushDataLayer({ event: "saludo_sin_microfono" });
      return;
    }

    if (!autorizado) {
      if (!(await registrarAutorizacion())) {
        setEstado("error-autorizacion");
        return;
      }
      setAutorizado(true);
      pushDataLayer({ event: "saludo_autorizado" });
    }

    setEstado("conectando");
    setDetalle("");
    try {
      const { Conversation } = await import("@elevenlabs/client");
      sesion.current = await Conversation.startSession({
        agentId,
        connectionType: "websocket",
        dynamicVariables: { company_name: empresa, user_name: "visitante" },
        clientTools: {
          mostrar_agenda: () => {
            window.dispatchEvent(new Event(EVENTO_MOSTRAR_AGENDA));
            return "El botón para agendar ya está resaltado en la página.";
          },
        },
        onConnect: () => pushDataLayer({ event: "saludo_llamada_iniciada" }),
        onModeChange: ({ mode }) => setEstado(mode === "speaking" ? "hablando" : "escuchando"),
        onDisconnect: () => {
          sesion.current = null;
          setEstado((e) => (e === "error-llamada" ? e : "terminada"));
        },
        onError: (mensaje) => {
          console.error("saludo_error_llamada", mensaje);
          setDetalle(String(mensaje).slice(0, 200));
          setEstado("error-llamada");
        },
      });
      setEstado((e) => (e === "conectando" ? "hablando" : e));
    } catch (error) {
      console.error("saludo_error_llamada", error);
      setDetalle((error instanceof Error ? error.message : String(error)).slice(0, 200));
      sesion.current = null;
      setEstado("error-llamada");
      pushDataLayer({ event: "saludo_error_llamada" });
    }
  }

  async function terminar() {
    await sesion.current?.endSession();
    sesion.current = null;
    setEstado("terminada");
  }

  const enLlamada = estado === "conectando" || estado === "hablando" || estado === "escuchando";
  const ocupado = estado === "enviando" || enLlamada;
  const textoEstado =
    estado === "conectando"
      ? textos.conectando
      : estado === "hablando"
        ? textos.hablando
        : estado === "escuchando"
          ? textos.escuchando
          : estado === "terminada"
            ? textos.terminada
            : "";
  const textoError =
    estado === "error-autorizacion"
      ? textos.errorAutorizacion
      : estado === "error-microfono"
        ? textos.errorMicrofono
        : estado === "error-llamada"
          ? textos.errorLlamada
          : "";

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
        {!autorizado && (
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

      {enLlamada ? (
        <button type="button" onClick={terminar} data-cta="saludo-terminar" className={`mt-4 ${botonClase}`}>
          <PhoneOff aria-hidden className="size-5" />
          {textos.terminar}
        </button>
      ) : (
        <button
          type="button"
          onClick={escuchar}
          disabled={!marcada || ocupado}
          aria-describedby={idAviso}
          data-cta="saludo-escuchar"
          className={`mt-4 ${botonClase} disabled:cursor-not-allowed disabled:opacity-50`}
        >
          {estado === "terminada" ? <RotateCcw aria-hidden className="size-5" /> : <Mic aria-hidden className="size-5" />}
          {estado === "enviando" ? textos.cargando : estado === "terminada" ? textos.otraVez : textos.escuchar}
        </button>
      )}

      <p role="status" className="mt-3 min-h-6 text-base font-semibold text-white" data-estado={estado}>
        {textoEstado}
      </p>
      {estado === "inicial" && <p className="text-sm text-white/75">{textos.microfono}</p>}
      {textoError && (
        <p role="alert" className="mt-1 text-base font-semibold text-red-200">
          {textoError}
        </p>
      )}
      {estado === "error-llamada" && detalle && <p className="mt-1 text-xs text-white/60">{detalle}</p>}
      {(estado === "error-microfono" || estado === "error-llamada") && (
        <details className="mt-4 rounded-xl bg-white/10 px-4 py-3 text-base leading-relaxed text-white/90">
          <summary className="cursor-pointer font-semibold text-white">{textos.transcripcionTitulo}</summary>
          <p className="mt-2">{transcripcion}</p>
        </details>
      )}
    </div>
  );
}

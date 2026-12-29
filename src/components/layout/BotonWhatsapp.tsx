"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/content/data/site";
import { whatsapp } from "@/content/data/i18n/whatsapp";
import { pushDataLayer } from "@/lib/analytics";
import { readConsent, subscribeConsent } from "@/lib/consent";
import type { Idioma } from "@/lib/i18n/config";

/** Isotipo de Mundo Lógico en SVG, trazado sobre public/isotipo-mundologico.png. */
function Isotipo() {
  return (
    <svg viewBox="18 20 204 122" className="w-[46px] h-auto" aria-hidden="true" focusable="false">
      <rect x="58" y="65" width="125" height="63" rx="31.5" fill="none" strokeWidth="25.5" className="stroke-white" />
      <g className="fill-mundo-dark">
        <path d="M39 77a19.5 19.5 0 0 0 0 39zM202 77a19.5 19.5 0 0 1 0 39z" />
        <rect x="106.5" y="25" width="27.5" height="18" rx="9" transform="rotate(-45 120.25 34)" />
        <g className="boton-wa-ojos">
          <circle cx="102.5" cy="96.5" r="12.8" />
          <circle cx="138.5" cy="96.5" r="12.8" />
        </g>
      </g>
    </svg>
  );
}

/**
 * Botón flotante de WhatsApp. Aparece cuando el visitante ya decidió sobre las cookies,
 * porque el banner ocupa la misma esquina. Al aparecer muestra el texto una vez y se
 * recoge; después el texto vuelve con el mouse o el teclado. Estilos en globals.css (.boton-wa).
 * Evento a GTM: whatsapp_click (llega a GA4 solo si hay trigger y etiqueta).
 */
export function BotonWhatsapp({ idioma }: { idioma: Idioma }) {
  const tx = whatsapp[idioma];
  // En el servidor se asume que no hay decisión: el botón no va en el HTML estático.
  const hayDecision = useSyncExternalStore(subscribeConsent, () => readConsent() !== null, () => false);
  if (!hayDecision) return null;

  const numero = site.contacto.whatsapp.replace(/\D/g, "");
  return (
    <a
      href={`https://wa.me/${numero}?text=${encodeURIComponent(tx.mensaje)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${tx.etiqueta} (${tx.pestanaNueva})`}
      data-cta="whatsapp-flotante"
      onClick={() => pushDataLayer({ event: "whatsapp_click", ubicacion: "flotante", idioma })}
      className="boton-wa fixed right-4 md:right-6 bottom-[max(1rem,env(safe-area-inset-bottom))] md:bottom-6 z-40 flex h-16 items-center rounded-[32px] rounded-br-lg bg-whatsapp text-mundo-dark shadow-[0_8px_24px_rgba(35,39,76,0.28)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-mundo-blue print:hidden"
    >
      <span className="boton-wa-texto overflow-hidden whitespace-nowrap text-[16px] font-bold leading-[64px]">
        {tx.etiqueta}
      </span>
      <span className="flex size-16 shrink-0 items-center justify-center">
        <Isotipo />
      </span>
    </a>
  );
}

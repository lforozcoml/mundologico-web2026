"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/content/data/site";
import { whatsapp } from "@/content/data/i18n/whatsapp";
import { pushDataLayer } from "@/lib/analytics";
import { readConsent, subscribeConsent } from "@/lib/consent";
import type { Idioma } from "@/lib/i18n/config";

/** Isotipo de Mundo Lógico en blanco, trazado sobre public/isotipo-mundologico.png. */
function Isotipo() {
  return (
    <svg viewBox="18 20 204 122" className="w-[46px] h-auto" aria-hidden="true" focusable="false">
      <rect x="58" y="65" width="125" height="63" rx="31.5" fill="none" strokeWidth="25.5" className="stroke-white" />
      <g className="fill-white">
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

/** Insignia con el logo de WhatsApp, para que el robot solo no parezca un chatbot. */
function InsigniaWhatsapp() {
  return (
    <span className="absolute -bottom-1 -right-1 flex size-6 items-center justify-center rounded-full border-2 border-white bg-whatsapp">
      <svg viewBox="0 0 24 24" className="size-[13px] fill-white" aria-hidden="true" focusable="false">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
      </svg>
    </span>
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
      className="boton-wa fixed right-4 md:right-6 bottom-[max(1rem,env(safe-area-inset-bottom))] md:bottom-6 z-40 flex h-16 items-center rounded-[32px] rounded-br-lg bg-mundo-blue text-white shadow-[0_8px_24px_rgba(35,39,76,0.28)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-mundo-blue print:hidden"
    >
      <span className="boton-wa-texto overflow-hidden whitespace-nowrap text-[16px] font-bold leading-[64px]">
        {tx.etiqueta}
      </span>
      <span className="flex size-16 shrink-0 items-center justify-center">
        <Isotipo />
      </span>
      <InsigniaWhatsapp />
    </a>
  );
}

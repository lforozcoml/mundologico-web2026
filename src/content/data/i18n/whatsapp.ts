/** Textos del botón flotante de WhatsApp (BotonWhatsapp). El número vive en site.contacto.whatsapp. */

import type { Idioma } from "../../../lib/i18n/config.ts";

export type TextosWhatsapp = {
  /** Texto visible del botón. */
  etiqueta: string;
  /** Aviso para lectores de pantalla, se suma a la etiqueta. */
  pestanaNueva: string;
  /** Mensaje con el que se abre el chat. */
  mensaje: string;
};

export const whatsapp: Record<Idioma, TextosWhatsapp> = {
  es: {
    etiqueta: "Escríbenos por WhatsApp",
    pestanaNueva: "se abre en una pestaña nueva",
    mensaje: "Hola, vengo del sitio web de Mundo Lógico y quiero más información.",
  },
  en: {
    etiqueta: "Message us on WhatsApp",
    pestanaNueva: "opens in a new tab",
    mensaje: "Hi, I found you through the Mundo Lógico website and would like more information.",
  },
};

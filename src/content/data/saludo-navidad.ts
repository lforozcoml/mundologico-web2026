/**
 * Textos de /demos-ml/saludo: saludo navideño 2026 a clientes, con un agente de
 * ElevenLabs que usa la voz clonada de Federico y habla a nombre del equipo.
 * Español e inglés (?lang=en, para clientes de EE. UU.). Sin raya larga (em dash), sin precios ni promesas.
 *
 * El mensaje del agente (primer mensaje y prompt) vive en ElevenLabs, no aquí.
 * `transcripcion` debe coincidir con ese primer mensaje: si cambia allá, cambiar aquí.
 *
 * Este archivo no importa nada en runtime para que los tests unitarios lo carguen con Node.
 */

import type { Textos } from "../../lib/i18n/tipos.ts";

/** Ruta de la página. No listada, igual que /demos-ml. */
export const RUTA_SALUDO = "/demos-ml/saludo";

/** Versión del aviso que se registra con cada autorización. Cambiarla si cambia el texto del aviso. */
export const VERSION_AVISO_SALUDO = "2026-12-16-v4";
/** Versión del aviso en inglés. Cambiarla si cambia `aviso` en textosSaludoEn. */
export const VERSION_AVISO_SALUDO_EN = "2026-12-17-v4-en";

export type IdiomaSaludo = "es" | "en";

/** Versión del aviso de cada idioma. La API solo acepta estas. */
export const VERSION_AVISO_POR_IDIOMA: Record<IdiomaSaludo, string> = {
  es: VERSION_AVISO_SALUDO,
  en: VERSION_AVISO_SALUDO_EN,
};

/** ?lang=en da inglés; cualquier otra cosa, español. */
export function idiomaSaludo(lang: unknown): IdiomaSaludo {
  return lang === "en" ? "en" : "es";
}

/** Nombre que se usa cuando el enlace no trae un código válido. */
export const EMPRESA_GENERICA = "tu empresa";

export const textosSaludo = {
  metaTitulo: "Feliz Navidad de parte del equipo",
  metaDescripcion: "Un saludo de Navidad del equipo de Mundo Lógico para nuestros clientes.",
  irAlSitio: "Ir a mundologico.com",
  etiqueta: "Felices fiestas 2026",
  /** `{empresa}` se reemplaza por el nombre de la empresa del código, o "tu empresa". */
  titulo: "¡Feliz Navidad, equipo de {empresa}!",
  tituloGenerico: "¡Feliz Navidad de parte de Mundo Lógico!",
  subtitulo: "Un saludo de todo el equipo de Mundo Lógico",
  desactivado: {
    titulo: "El saludo no está disponible en este momento",
    texto: "Vuelve a intentarlo más tarde. Igual te deseamos una feliz Navidad y un próspero 2027.",
  },
  /** Página de cierre: se muestra desde la fecha de src/lib/saludo-cierre.ts. */
  cierre: {
    metaTitulo: "Gracias por acompañarnos en 2026",
    metaDescripcion: "El saludo de fin de año del equipo de Mundo Lógico ya terminó. Gracias por acompañarnos.",
    titulo: "Gracias por acompañarnos en 2026",
    texto: "Nuestro saludo de Navidad ya terminó. Te deseamos un gran 2027, y si quieres que conversemos, aquí estamos.",
  },
  // [REVISAR LEGAL] Aviso corto bajo el botón (Ley 1581). Tocar el botón es la autorización:
  // conducta inequívoca (Decreto 1377 de 2013, art. 7), no casilla premarcada, que no vale como
  // autorización expresa. Cada clic queda registrado en Make con la versión del aviso.
  // Pendiente: completar /privacidad (responsable, NIT, dirección, área, proveedores y plazos).
  aviso: {
    antesDelEnlace:
      "Al tocar el botón autorizas que grabemos y transcribamos la conversación solo para este saludo y, si pides una reunión, que usemos tu nombre y correo para agendarla. La voz de Federico está recreada con IA. No compartas datos sensibles. ",
    enlace: "Política de privacidad",
    despuesDelEnlace: ".",
  },
  escuchar: "Escuchar el saludo",
  cargando: "Un momento...",
  /** Pista bajo el botón: el navegador pide el micrófono al tocarlo. */
  microfono: "Te pediremos el micrófono para que puedas responder.",
  conectando: "Conectando con el saludo...",
  hablando: "Te estamos saludando. Si quieres, responde con tu voz.",
  escuchando: "Te escuchamos. Habla cuando quieras.",
  terminar: "Terminar",
  terminada: "Gracias por escucharnos. Feliz Navidad.",
  otraVez: "Escuchar de nuevo",
  errorMicrofono: "Para escuchar el saludo y conversar, permite el uso del micrófono en tu navegador y vuelve a intentarlo.",
  errorLlamada: "No pudimos iniciar el saludo. Intenta de nuevo en un momento.",
  transcripcionTitulo: "Leer el saludo",
  /** Primer mensaje del agente. `{empresa}` igual que en el título. */
  transcripcion:
    "Hola, equipo de {empresa}. Les habla Federico Orozco, de Mundo Lógico. La voz es mía, recreada con inteligencia artificial, y el mensaje lo escribimos entre todo el equipo. Este año quisimos regalarles algo distinto: tiempo. Por eso nuestra lista de deseos para ustedes en 2027 es sencilla: menos tareas repetidas y más tiempo para lo que de verdad importa. La tecnología nos presta la voz, pero las gracias son nuestras: gracias por confiar en nosotros este año. Les deseamos una feliz Navidad y el más próspero 2027, para su empresa y para sus familias. Y si quieren conversar un rato más, saber lo que hacemos o agendar una reunión, aquí estoy.",
  pie: "La IA nos ayuda a llegar a más personas, no reemplaza el trato humano.",
  agendar: "Agendar una reunión",
  /** Texto para lectores de pantalla cuando el agente señala el botón de agendar. */
  agendaResaltada: "El botón para agendar una reunión está al final de la página.",
  errorAutorizacion: "No pudimos registrar tu autorización. Intenta de nuevo en un momento.",
} as const;

export type TextosSaludo = Textos<typeof textosSaludo>;

/**
 * Versión en inglés para clientes de EE. UU. Mismo tono: cálido, corto, a nombre del equipo.
 * `transcripcion` debe coincidir con el primer mensaje del agente en inglés en ElevenLabs.
 */
export const textosSaludoEn: TextosSaludo = {
  metaTitulo: "Merry Christmas from our team",
  metaDescripcion: "A Christmas greeting from the Mundo Lógico team to our clients.",
  irAlSitio: "Go to mundologico.com",
  etiqueta: "Happy holidays 2026",
  titulo: "Merry Christmas, {empresa} team!",
  tituloGenerico: "Merry Christmas from Mundo Lógico!",
  subtitulo: "A greeting from the whole Mundo Lógico team",
  desactivado: {
    titulo: "The greeting is not available right now",
    texto: "Please try again later. Either way, we wish you a Merry Christmas and a prosperous 2027.",
  },
  cierre: {
    metaTitulo: "Thank you for being with us in 2026",
    metaDescripcion: "The Mundo Lógico team's holiday greeting has ended. Thank you for being with us.",
    titulo: "Thank you for being with us in 2026",
    texto: "Our Christmas greeting has ended. We wish you a great 2027, and if you'd like to talk, we're here.",
  },
  // [REVISAR LEGAL] Mismo criterio que el aviso en español: tocar el botón es la autorización.
  aviso: {
    antesDelEnlace:
      "By tapping the button, you agree that we record and transcribe this conversation only for this greeting and, if you ask for a meeting, that we use your name and email to schedule it. Federico's voice is recreated with AI. Please don't share sensitive information. ",
    enlace: "Privacy policy (in Spanish)",
    despuesDelEnlace: ".",
  },
  escuchar: "Listen to the greeting",
  cargando: "One moment...",
  microfono: "We'll ask for your microphone so you can reply.",
  conectando: "Connecting to the greeting...",
  hablando: "We're greeting you. Feel free to reply with your voice.",
  escuchando: "We're listening. Speak whenever you like.",
  terminar: "End",
  terminada: "Thanks for listening. Merry Christmas.",
  otraVez: "Listen again",
  errorMicrofono: "To listen and talk, allow microphone access in your browser and try again.",
  errorLlamada: "We couldn't start the greeting. Please try again in a moment.",
  transcripcionTitulo: "Read the greeting",
  transcripcion:
    "Hi, {empresa} team. This is Federico Orozco, from Mundo Lógico. The voice is mine, recreated with artificial intelligence, and the message was written by our whole team. This year we wanted to give you something different: time. So our wish list for you in 2027 is simple: fewer repetitive tasks and more time for what really matters. Technology lends us the voice, but the thanks are all ours: thank you for trusting us this year. We wish you a Merry Christmas and a very prosperous 2027, for your company and for your families. And if you'd like to talk a little longer, hear what we do, or book a meeting, I'm right here.",
  pie: "AI helps us reach more people. It doesn't replace the human touch.",
  agendar: "Book a meeting",
  agendaResaltada: "The button to book a meeting is at the bottom of the page.",
  errorAutorizacion: "We couldn't record your consent. Please try again in a moment.",
};

export const textosSaludoPorIdioma: Record<IdiomaSaludo, TextosSaludo> = { es: textosSaludo, en: textosSaludoEn };

/** Nombre genérico de la empresa por idioma. */
export const EMPRESA_GENERICA_POR_IDIOMA: Record<IdiomaSaludo, string> = { es: EMPRESA_GENERICA, en: "your company" };

/** Reemplaza {empresa} en un texto. */
export function conEmpresa(texto: string, empresa: string): string {
  return texto.replaceAll("{empresa}", empresa);
}

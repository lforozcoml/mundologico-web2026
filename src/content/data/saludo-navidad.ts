/**
 * Textos de /demos-ml/saludo: saludo navideño 2026 a clientes, con un agente de
 * ElevenLabs que usa la voz clonada de Federico y habla a nombre del equipo.
 * Solo español. Sin raya larga (em dash), sin precios ni promesas.
 *
 * El mensaje del agente (primer mensaje y prompt) vive en ElevenLabs, no aquí.
 * `transcripcion` debe coincidir con ese primer mensaje: si cambia allá, cambiar aquí.
 *
 * Este archivo no importa nada en runtime para que los tests unitarios lo carguen con Node.
 */

/** Ruta de la página. No listada, igual que /demos-ml. */
export const RUTA_SALUDO = "/demos-ml/saludo";

/** Versión del aviso que se registra con cada autorización. Cambiarla si cambia el texto del aviso. */
export const VERSION_AVISO_SALUDO = "2026-12-16-v3";

/** Nombre que se usa cuando el enlace no trae un código válido. */
export const EMPRESA_GENERICA = "tu empresa";

export const textosSaludo = {
  metaTitulo: "Feliz Navidad de parte del equipo",
  metaDescripcion: "Un saludo de Navidad del equipo de Mundo Lógico para nuestros clientes.",
  irAlSitio: "Ir a mundologico.com",
  etiqueta: "Felices fiestas 2026",
  /** `{empresa}` se reemplaza por el nombre de la empresa del código, o "tu empresa". */
  titulo: "Feliz Navidad, equipo de {empresa}",
  tituloGenerico: "Feliz Navidad de parte de Mundo Lógico",
  subtitulo: "Un saludo de todo el equipo de Mundo Lógico",
  desactivado: {
    titulo: "El saludo no está disponible en este momento",
    texto: "Vuelve a intentarlo más tarde. Igual te deseamos una feliz Navidad y un próspero 2027.",
  },
  // [REVISAR LEGAL] Aviso de IA, voz clonada y grabación (Ley 1581). Pendiente de aprobación de Federico
  // y de completar /privacidad (responsable, NIT, dirección, área, proveedores y plazos).
  aviso: {
    antesDelEnlace:
      "El saludo usa una réplica de la voz de Federico Orozco hecha con inteligencia artificial, con su autorización. No es él en persona. Si le respondes, la conversación se graba y se transcribe solo para operar este saludo y responder tus preguntas sobre Mundo Lógico. Si pides una reunión, usamos tu nombre y tu correo solo para agendarla. No compartas datos sensibles. Más detalles en nuestra ",
    enlace: "política de privacidad",
    despuesDelEnlace: ".",
    casilla: "Autorizo el tratamiento de mis datos para este fin",
  },
  escuchar: "Escuchar el saludo",
  cargando: "Un momento...",
  /** Pista bajo el botón: el navegador pide el micrófono al tocarlo. */
  microfono: "Tu navegador te pedirá permiso para usar el micrófono. Así puedes responder con tu voz.",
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

export type TextosSaludo = typeof textosSaludo;

/** Reemplaza {empresa} en un texto. */
export function conEmpresa(texto: string, empresa: string): string {
  return texto.replaceAll("{empresa}", empresa);
}

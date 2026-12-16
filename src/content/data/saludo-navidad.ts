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
export const VERSION_AVISO_SALUDO = "2026-12-16";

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
      "El saludo usa una réplica de la voz de Federico Orozco hecha con inteligencia artificial, con su autorización. No es él en persona. Si le respondes, la conversación se graba y se transcribe solo para operar este saludo. No compartas datos sensibles. Más detalles en nuestra ",
    enlace: "política de privacidad",
    despuesDelEnlace: ".",
    casilla: "Autorizo el tratamiento de mis datos para este fin",
  },
  escuchar: "Escuchar el saludo",
  cargando: "Un momento...",
  listo: "Listo. Toca el botón de llamada en la parte de abajo de la pantalla y permite el uso del micrófono.",
  transcripcionTitulo: "Leer el saludo",
  /** Primer mensaje del agente. `{empresa}` igual que en el título. */
  transcripcion:
    "Hola, equipo de {empresa}. Les saludamos desde Mundo Lógico. Este mensaje lo hicimos con ayuda de la inteligencia artificial, para que nuestro saludo les llegue a cada uno. Queremos darles las gracias por confiar en nosotros este 2026. Para el próximo año vamos a trabajar en lo que ustedes necesitan para automatizar sus procesos. No para reemplazar a las personas, sino para que el trabajo sea más ágil y quede tiempo para lo importante. En enero les escribiremos para conocerlo. Les deseamos una feliz Navidad y un próspero 2027. Un saludo de todo el equipo de Mundo Lógico.",
  pie: "La IA nos ayuda a llegar a más personas, no reemplaza el trato humano.",
  agendar: "Hablemos en enero",
  errorAutorizacion: "No pudimos registrar tu autorización. Intenta de nuevo en un momento.",
} as const;

export type TextosSaludo = typeof textosSaludo;

/** Reemplaza {empresa} en un texto. */
export function conEmpresa(texto: string, empresa: string): string {
  return texto.replaceAll("{empresa}", empresa);
}

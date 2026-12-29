/**
 * Texto de /privacidad (solo en español, por decisión). Fuente única: la página solo lo pinta.
 * [REVISAR LEGAL]: borrador pendiente de aprobación y de revisión de un abogado.
 *
 * Los datos que faltan van en null en DATOS_POR_CONFIRMAR y se ven resaltados como
 * "[Pendiente: ...]". No publicar a producción mientras quede alguno.
 *
 * Solo importa datos con ruta relativa para que los tests unitarios lo carguen con Node.
 */
import { site } from "./site.ts";

const DATOS_POR_CONFIRMAR: Record<string, string | null> = {
  "NIT": "900017453-2",
  // Variable de entorno y no texto fijo: el repositorio es público. Se fija en el build.
  "dirección física": process.env.DIRECCION_RESPONSABLE?.trim() || null,
  // Debe coincidir con la retención configurada en cada agente de ElevenLabs (sin límite por defecto).
  "plazo de conservación de grabaciones de voz": "hasta noventa (90) días desde la conversación",
  "fecha de entrada en vigencia": null,
};

/** Valor confirmado o la marca visible de pendiente. */
function dato(campo: keyof typeof DATOS_POR_CONFIRMAR): string {
  return DATOS_POR_CONFIRMAR[campo] ?? `[Pendiente: ${campo}]`;
}

export type ItemPolitica = { titulo?: string; texto: string };
export type BloquePolitica = { tipo: "parrafo" | "nota"; texto: string } | { tipo: "lista"; items: readonly ItemPolitica[] };
export type SeccionPolitica = { titulo: string; bloques: readonly BloquePolitica[] };

const correo = site.contacto.email;
/** Buzón para ejercer derechos sobre los datos. Los plazos de la sección 7 corren desde que llega el mensaje. */
const correoDatos = "info@mundologico.com";
const p = (texto: string): BloquePolitica => ({ tipo: "parrafo", texto });
const nota = (texto: string): BloquePolitica => ({ tipo: "nota", texto });
const lista = (...items: ItemPolitica[]): BloquePolitica => ({ tipo: "lista", items });

const secciones: readonly SeccionPolitica[] = [
  {
    titulo: "1. Datos que recolectamos",
    bloques: [
      p("Según cómo uses el sitio o contrates nuestros servicios, podemos recolectar:"),
      lista(
        { titulo: "Formularios de contacto", texto: "nombre, apellidos, correo, teléfono, empresa, tema de interés y el mensaje que escribas." },
        { titulo: "Agenda de reuniones", texto: "los datos que escribas al reservar o que le dictes a un agente de voz, como nombre y correo." },
        { titulo: "Agentes de voz con IA", texto: "la grabación de tu voz, la transcripción de la conversación y lo que cuentes en ella. También la fecha, la versión del aviso y el tipo de navegador cuando registramos tu autorización." },
        { titulo: "Conversaciones por WhatsApp", texto: "tu número, tu nombre de perfil y los mensajes que nos envíes." },
        { titulo: "Navegación", texto: "dirección IP, tipo de dispositivo y navegador, páginas visitadas y, si aceptas la analítica, la grabación de la navegación descrita en la sección 4." },
      ),
    ],
  },
  {
    titulo: "2. Para qué usamos tus datos",
    bloques: [
      lista(
        { texto: "Responder tus solicitudes y agendar reuniones." },
        { texto: "Prestar y mejorar los servicios contratados." },
        { texto: "Operar los agentes de voz, revisar su calidad y corregir sus respuestas." },
        { texto: "Enviarte información comercial de Mundo Lógico por correo o WhatsApp, solo si lo autorizaste aparte. Puedes retirarte cuando quieras." },
        { texto: "Medir el uso del sitio, detectar fallas y corregirlas." },
        { texto: "Prevenir fraudes y envíos automáticos." },
        { texto: "Cumplir obligaciones legales, contables y fiscales." },
      ),
    ],
  },
  {
    titulo: "3. Agentes de voz con inteligencia artificial",
    bloques: [
      p("Algunas páginas te permiten conversar con un agente de voz. Es una inteligencia artificial, no una persona, y puede usar una réplica de la voz de alguien de nuestro equipo, hecha con su autorización."),
      lista(
        { titulo: "Qué pasa con la conversación", texto: "se graba y se transcribe. El audio lo procesa ElevenLabs, nuestro proveedor de voz con IA." },
        { titulo: "Cuándo empieza", texto: "solo después de que lees el aviso y tocas el botón para hablar. Antes de eso no usamos tu micrófono." },
        { titulo: "Datos sensibles", texto: "tu voz puede ser un dato sensible. No estás obligada ni obligado a autorizar su uso: si prefieres no hablar con el agente, escríbenos o agenda por los otros medios del sitio. Te pedimos no compartir datos de salud, creencias, orientación sexual, datos financieros ni información de niñas, niños o adolescentes." },
        { titulo: "Lo que no hacemos", texto: "no usamos tu voz para identificarte, ni para crear una réplica de ella, ni la vendemos." },
        { titulo: "Cómo borrarla", texto: `escribe a ${correoDatos} con la fecha y hora aproximada de la conversación y la eliminamos, salvo que la ley nos obligue a conservarla.` },
      ),
    ],
  },
  {
    titulo: "4. Cookies, medición y diagnóstico",
    bloques: [
      p("Usamos cookies y tecnologías similares, agrupadas así:"),
      lista(
        { titulo: "Necesarias", texto: "permiten que el sitio funcione, protegen los formularios de envíos automáticos y recuerdan tu decisión sobre cookies. Incluyen reportes técnicos de errores y rendimiento con Sentry. Siempre están activas." },
        { titulo: "Analítica", texto: "Google Analytics, para medir qué páginas se visitan, desde qué dispositivo y por cuánto tiempo." },
        { titulo: "Grabación de la navegación", texto: "solo si aceptas la analítica, Sentry graba una muestra de las visitas y las que tienen errores: clics, recorrido y cambios en la página. Los textos, los campos que llenas y las imágenes se ocultan. No graba tu voz ni tu cámara." },
        { titulo: "Marketing", texto: "Google Ads, para medir campañas publicitarias. Solo se activan con tu aceptación." },
      ),
      p("Al ingresar se muestra un aviso de cookies. Las de analítica quedan activas mientras no las rechaces; la grabación de la navegación y las de marketing solo se activan si las aceptas. Tu decisión se guarda en tu navegador por 12 meses."),
      nota("Puedes cambiar tu decisión en cualquier momento desde el enlace \"Configurar cookies\" al pie de cada página, o deshabilitar las cookies desde la configuración de tu navegador."),
    ],
  },
  {
    titulo: "5. Con quién compartimos tus datos",
    bloques: [
      p("No vendemos tus datos. Usamos proveedores que los tratan por encargo nuestro y solo para las finalidades de esta política:"),
      lista(
        { titulo: "ElevenLabs", texto: "agentes de voz, grabación y transcripción." },
        { titulo: "Make", texto: "automatización que recibe los formularios y las autorizaciones y los lleva a nuestros sistemas." },
        { titulo: "Facilito", texto: "agenda de reuniones y CRM, donde gestionamos contactos y citas." },
        { titulo: "Google", texto: "correo y hojas de cálculo donde registramos solicitudes, además de Analytics y Ads." },
        { titulo: "WhatsApp (Meta)", texto: "mensajes que decidas enviarnos o recibir por ese canal." },
        { titulo: "Sentry", texto: "reportes de errores, rendimiento y grabación de la navegación." },
        { titulo: "Vercel", texto: "alojamiento del sitio." },
        { titulo: "Cloudflare", texto: "verificación de que quien envía un formulario es una persona." },
      ),
      p("Varios de estos proveedores guardan o procesan la información fuera de Colombia, principalmente en Estados Unidos. También podemos entregar datos a autoridades cuando la ley lo exija."),
    ],
  },
  {
    titulo: "6. Cuánto tiempo los conservamos",
    bloques: [
      lista(
        { titulo: "Grabaciones y transcripciones de voz", texto: `${dato("plazo de conservación de grabaciones de voz")}. Después se eliminan.` },
        { titulo: "Datos de contacto, clientes y prueba de tus autorizaciones", texto: "hasta diez (10) años contados desde el último tratamiento, o hasta que pidas su eliminación." },
      ),
      p("En todos los casos podemos conservar lo que una obligación legal o contractual nos exija."),
    ],
  },
  {
    titulo: "7. Tus derechos y cómo ejercerlos",
    bloques: [
      p("Como titular puedes:"),
      lista(
        { texto: "Conocer, actualizar y rectificar tus datos." },
        { texto: "Pedir prueba de la autorización que nos diste." },
        { texto: "Saber qué uso les hemos dado." },
        { texto: "Revocar la autorización o pedir que los eliminemos, cuando no haya un deber legal o contractual de conservarlos." },
        { texto: "Consultarlos gratis." },
        { texto: "Presentar una queja ante la Superintendencia de Industria y Comercio, después de haber agotado el trámite con nosotros." },
      ),
      p(`El equipo de Mundo Lógico atiende estas solicitudes en ${correoDatos}. Incluye tu nombre, un medio para responderte, qué necesitas y los documentos que quieras hacer valer. Podemos pedirte un dato adicional para confirmar tu identidad antes de entregar o borrar información.`),
      lista(
        { titulo: "Consultas", texto: "respondemos en máximo diez (10) días hábiles. Si no alcanzamos, te decimos por qué y respondemos en máximo cinco (5) días hábiles más." },
        { titulo: "Reclamos", texto: "si falta información, te la pedimos dentro de los cinco (5) días siguientes. Con el reclamo completo respondemos en máximo quince (15) días hábiles. Si no alcanzamos, te decimos por qué y respondemos en máximo ocho (8) días hábiles más." },
      ),
      nota(`Para dejar de recibir información comercial basta con pedirlo por WhatsApp o a ${correoDatos}. No necesitas documento ni explicar el motivo.`),
    ],
  },
  {
    titulo: "8. Menores de edad",
    bloques: [
      p(`El sitio y sus agentes de voz están dirigidos a empresas y personas adultas. Si crees que tenemos datos de una niña, un niño o adolescente, escríbenos a ${correoDatos} para eliminarlos.`),
    ],
  },
  {
    titulo: "9. Cambios y vigencia",
    bloques: [
      p(`Esta versión rige desde: ${dato("fecha de entrada en vigencia")}. Reemplaza la publicada el 1 de octubre de 2023. Tus datos permanecen en nuestras bases durante los plazos de la sección 6.`),
      p("Si cambiamos algo sustancial, como las finalidades o quién responde por tus datos, te avisaremos antes de aplicarlo. Si cambia la finalidad, te pediremos una nueva autorización."),
    ],
  },
];

export const politica = {
  porConfirmar: DATOS_POR_CONFIRMAR,
  metaTitulo: "Política de privacidad",
  metaDescripcion: "Política de privacidad y tratamiento de datos personales de Mundo Lógico S.A.S. Ley 1581 de 2012.",
  etiqueta: "Legal",
  titulo: "Política de privacidad y tratamiento de datos",
  normas: `Ley 1581 de 2012 · Decreto 1377 de 2013 · Vigente desde: ${dato("fecha de entrada en vigencia")}`,
  responsable: {
    etiqueta: "Responsable del tratamiento",
    nombre: "MUNDO LÓGICO S.A.S.",
    lineas: [
      `NIT: ${dato("NIT")}`,
      `Dirección: ${dato("dirección física")}, ${site.contacto.ciudad}`,
      `Correo: ${correo} · Teléfono: ${site.contacto.telefono}`,
      `Solicitudes sobre tus datos: ${correoDatos}`,
      "Web: mundologico.com",
    ],
  },
  secciones,
  cierre: {
    etiqueta: "Tu autorización",
    texto: "Navegar por el sitio no equivale a autorizar el uso de tus datos de contacto ni de tu voz. Te pedimos esa autorización en cada formulario y antes de cada conversación con un agente de voz.",
    enlace: "← Ver términos y condiciones",
  },
} as const;

/** Todo el texto visible en orden, para pruebas y para la revisión legal. */
export function textoPolitica(): string {
  const { titulo, normas, responsable, cierre } = politica;
  const cuerpo = politica.secciones.flatMap((s) => [
    `## ${s.titulo}`,
    ...s.bloques.flatMap((b) =>
      b.tipo === "lista" ? b.items.map((i) => `- ${i.titulo ? `**${i.titulo}:** ` : ""}${i.texto}`) : [b.texto],
    ),
  ]);
  return [`# ${titulo}`, normas, responsable.etiqueta, responsable.nombre, ...responsable.lineas, ...cuerpo, `## ${cierre.etiqueta}`, cierre.texto].join("\n\n");
}

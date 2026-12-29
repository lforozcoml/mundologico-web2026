@AGENTS.md

# CLAUDE.md: mundologico-web2026

## Qué es este proyecto

Sitio web de Mundo Lógico en Next.js 16 + TypeScript + Tailwind CSS v4.
Repositorio: `lforozcoml/mundologico-web2026`. Rama de trabajo: `feat/secciones-home`.
Dev server: `localhost:3000`.

## Reglas de comportamiento

- Rol: experto crítico y estratégico, no complaciente
- Idioma: español, tono colombiano informal
- Sin em-dashes
- Si algo está mal planteado, decirlo antes de responder
- Emojis: ✅ éxito, 🔴 error no controlado, ⚠️ error controlado, 🔄 progreso

## Stack

| Capa | Tecnología |
|---|---|
| Framework | Next.js 16 App Router |
| Lenguaje | TypeScript, tipado obligatorio |
| Estilos | Tailwind CSS v4 con `@theme inline` |
| Fuente | Tajawal (Google Fonts via next/font) |
| Contenido | Archivos `.ts` en `src/content/data/` |
| Formulario | API route `/api/contact` → webhook Make.com |
| Deploy | Vercel (equipo `federico-orozcos-projects`). En vivo en `mundologico.com`. Ver sección Deploy |

## Deploy

**Todo lo que entra a `main` se publica solo en `mundologico.com`** (verificado 2026-12-29: la fusión del PR 1 publicó en cerca de un minuto). `feat/secciones-home` es la rama de trabajo: cada push genera un **Preview** en Vercel (protegido con login de Vercel) y no toca producción.

1. Abrir el PR del cambio contra `feat/secciones-home`. GitHub corre las pruebas (`.github/workflows/pruebas.yml`).
2. Fusionarlo y revisar el Preview. La URL aparece en el comentario de Vercel del PR y en el dashboard.
3. Para publicar: PR de `feat/secciones-home` a `main`, con commit de merge (no squash, para que las ramas no diverjan) y pruebas en verde. No borrar `feat/secciones-home`.
4. Verificar en vivo con `curl -s https://mundologico.com/productos` (canonical, título).

No promover Previews a mano (`vercel promote`): `main` queda atrás y la siguiente fusión pisa lo publicado. Si algo sale mal, devolver con `vercel rollback <url-del-deployment-anterior> --scope federico-orozcos-projects`. El rollback apaga la publicación automática hasta el siguiente `vercel promote`.

## Tokens de marca

```
mundo-dark:    #23274C
mundo-blue:    #176BEC
mundo-teal:    #04BCA6
mundo-purple:  #513EF5
mundo-lavender:#6F6DFB
```

## Estructura de páginas

| Ruta | Componente / Archivo |
|---|---|
| `/` | `src/app/[lang]/page.tsx` |
| `/productos` | `src/app/[lang]/productos/page.tsx` |
| `/productos/ecommerce-shopify` | `src/app/[lang]/productos/ecommerce-shopify/page.tsx` (datos en `src/content/data/ecommerce-shopify.ts`) |
| `/nosotros` | `src/app/[lang]/nosotros/page.tsx` |
| `/casos` | `src/app/[lang]/casos/page.tsx` |
| `/casos/[slug]` | `src/app/[lang]/casos/[slug]/page.tsx` |
| `/demos-ml` (no listada) | `src/app/(sin-prefijo)/demos-ml/page.tsx` (datos en `src/content/data/demos.ts`) |
| `/demos-ml/agente-voz` (no listada) | `src/app/(sin-prefijo)/demos-ml/agente-voz/page.tsx` (textos en `src/content/data/demo-agente-voz.ts`) |
| `/demos-ml/saludo` (no listada, saludo navideño 2026) | `src/app/(sin-prefijo)/demos-ml/saludo/page.tsx` (textos en `src/content/data/saludo-navidad.ts`, códigos en `src/lib/saludo-codigos.ts`) |
| `/terminos` | `src/app/[lang]/terminos/page.tsx` |
| `/privacidad` | `src/app/[lang]/privacidad/page.tsx` |
| `/contacto/[slug]` (tarjeta NFC) | `src/app/(sin-prefijo)/contacto/[slug]/page.tsx` y `contacto.vcf/route.ts` |
| `/en`, `/en/products`, `/en/products/shopify-ecommerce`, `/en/case-studies`, `/en/case-studies/[slug]`, `/en/about` | Mismas carpetas de `src/app/[lang]/` (ver i18n) |
| `POST /api/contact` | `src/app/api/contact/route.ts` |
| `POST /api/saludo/autorizacion` | `src/app/api/saludo/autorizacion/route.ts` |

## Decisiones importantes

- **Casos anonimizados**: nombres reemplazados por sector. Slugs intactos.
- **Formulario**: valida campos → POST al webhook de Make (`MAKE_WEBHOOK_URL` en env).
- **CTAs de diagnóstico**: `CALENDARIO_URL` centralizado en `site.ts`, todos abren en nueva pestaña.
- **IALabSection**: cliente component con isotipo SVG flotante y parallax (lerp 0.06).
- **i18n**: ver sección i18n. Inglés publicado desde 2026-11-14 (`PUBLICADO_EN = true`).
- **Metadata**: cada página usa `pageMetadata()` de `src/lib/metadata.ts` (canonical, openGraph, twitter). No definir canonical ni openGraph en el layout: Next mezcla la metadata de forma superficial y las páginas heredarían los del home.
- **areaServed** (JSON-LD, confirmado 2026-11-13): Organization `["CO", "US"]`; servicio de Shopify Colombia y EE.UU. (`AREA_SERVICIO` en `ecommerce-shopify.ts`). La meta description del hub dice "Colombia y EE.UU." en los dos idiomas.
- **Imagen social**: diseño en `src/lib/imagen-social.tsx`. Español en `src/app/opengraph-image.tsx` (`/opengraph-image`), inglés en `src/app/opengraph-image-en/route.tsx` (`/opengraph-image-en`). `pageMetadata()` elige la del idioma.
- **Cookies**: banner propio con Google Consent Mode v2 (`src/lib/consent.ts`, `CookieBanner.tsx`). Analítica activa por defecto con opción de rechazo, marketing apagado hasta aceptar. Para opt-in estricto: `analytics: false` en `CONSENT_DEFAULTS`. GTM: `GTM-MM4PSS2`. La grabación de la navegación (Sentry Replay) solo arranca con una aceptación expresa guardada (`grabacion` en `ml-consent`, `src/lib/grabacion.ts`); lo que Sentry no recoge está en `src/lib/sentry-datos.ts`.
- **Privacidad**: todo el texto de `/privacidad` sale de `src/content/data/privacidad.ts`. Los datos sin confirmar van en `null` y se ven como `[Pendiente: ...]`: no promover a producción mientras quede alguno. No escribir un plazo fijo para las grabaciones de voz hasta que la retención de cada agente en ElevenLabs coincida (sin límite por defecto). Proveedor nuevo que reciba datos personales: agregarlo a la sección 5 de la política.
- **Botón flotante de WhatsApp**: `src/components/layout/BotonWhatsapp.tsx`, montado en `src/app/[lang]/layout.tsx` (no sale en demos ni en la tarjeta digital). Número en `site.contacto.whatsapp`, textos en `src/content/data/i18n/whatsapp.ts`. Aparece después de decidir sobre las cookies, porque el banner usa la misma esquina. Evento `whatsapp_click`. Reemplaza la etiqueta HTML de GTM: esa etiqueta debe estar pausada o salen dos botones.
- **Agente de voz Federico**: `/demos-ml/agente-voz` es un agente de IA con la voz clonada de Federico Orozco (agente "Federico" en ElevenLabs). Carga el widget de ElevenLabs (script con versión fija en `demo-agente-voz.ts`) solo si la bandera de Make (`MAKE_DEMO_ESTADO_URL`, `src/lib/demo-estado.ts`) responde exactamente `enabled: true` y hay `NEXT_PUBLIC_ELEVENLABS_AGENT_ID`. Falla cerrado. El widget se monta después de aceptar el aviso de IA, voz clonada y grabación (texto `[REVISAR LEGAL]`). La ruta es neutra a propósito: no depende del nombre del agente. La tarjeta en `/demos-ml` es aparte: `activo` en `demos.ts`.

- **Saludo navideño 2026**: `/demos-ml/saludo?t=<codigo>` es un agente aparte de ElevenLabs con la voz clonada de Federico que habla a nombre del equipo. La URL lleva un código opaco (nunca nombres en la URL ni en el repo). El código se busca primero en `SALUDO_CODIGOS` (respaldo fijo) y luego en Airtable, tabla "Saludo · Códigos" (`tblUSxxmYeskKmjVa`, base Seguimiento de Proyectos), solo si `Activo` está marcado (`src/lib/saludo-airtable.ts`, caché de 5 minutos). Así se agregan o apagan códigos sin desplegar. Un solo botón "Escuchar el saludo" con un aviso corto debajo: tocarlo es la autorización (conducta inequívoca, sin casilla; una casilla premarcada no vale como autorización expresa). Al tocarlo: pide el micrófono, registra la autorización en Make (`MAKE_SALUDO_WEBHOOK_URL`) y solo entonces abre la conversación con `@elevenlabs/client` (websocket, versión fija en `package.json`), sin el widget flotante. Si la autorización no queda registrada, no se conecta (falla cerrado). El agente solo acepta los dominios de su Allowlist en ElevenLabs: cada Preview nuevo hay que agregarlo allá. Si el agente deja de conectar (falla también en "Test AI agent" de ElevenLabs), lo más rápido es duplicar de nuevo el agente "Federico" y reaplicar primer mensaje y prompt probando tras cada paso; luego cambiar `NEXT_PUBLIC_ELEVENLABS_SALUDO_AGENT_ID` y armar un Preview nuevo (la variable se fija en el build). Bandera propia `MAKE_SALUDO_ESTADO_URL`, o la del demo si falta. **Cierre**: desde `CIERRE_SALUDO` (`src/lib/saludo-cierre.ts`, 12 de enero de 2027 a las 00:00 de Colombia) la ruta muestra una página de cierre y la API responde 410, sin tocar la bandera, que puede ser la misma del demo de Federico. El mensaje del agente vive en ElevenLabs: si cambia, actualizar `transcripcion` en `saludo-navidad.ts`. El agente puede contar qué hace Mundo Lógico y, si el cliente quiere reunirse, agenda por voz con la herramienta `agendar_reunion` del demo (nombre y correo, cubiertos por el aviso v3) o llama la herramienta de cliente `mostrar_agenda`, que resalta el botón de agendar (`BotonAgendarSaludo`).

## Producto e-commerce Shopify

Página `/productos/ecommerce-shopify`. Todo el contenido sale de `src/content/data/ecommerce-shopify.ts`; los componentes viven en `src/components/sections/ecommerce/`.

**Publicación por flags** (todos en ese archivo):

- `PUBLICADO` (true desde 2026-11-06): la página está publicada e indexable (`index, follow`, en el sitemap con `lastmod` de `ULTIMA_ACTUALIZACION`) y las entradas desde home (franja `EntradaEcommerce`), `/productos` (puertas y ancla `#automatizacion`) y footer están activas. Si vuelve a `false`: `noindex, nofollow`, sale del sitemap y desaparecen esas entradas; home, `/productos` y footer quedan como antes de la página.
- `MODULO_PEDIDOS`, `MODULO_CONCILIACION`, `MODULO_AGENTE` (false): "Operación conectada" solo se muestra si hay un módulo probado en un cliente real.
- `mostrarCifraParchita` (false): requiere autorización para publicar la cifra.
- Por tienda: `autorizado` y `mostrarEnlace`. Tienda Verde no se incluye hasta tener evidencia y consentimiento.

**Términos fijos** (usar siempre igual en toda la página):

- "llamada, sin costo" (sin duración: la fija la agenda de Facilito)
- "Revisión de tienda" con seis frentes
- "plan a 30, 60 y 90 días"
- "paquete mensual de horas"
- "primera respuesta en horario hábil (lunes a viernes, hora de Colombia)"
- "se cotiza aparte, con alcance acordado por escrito"
- "a nombre de tu empresa"
- "acceso de colaborador con permisos mínimos"
- No usar la palabra "campañas" en la sección de soporte.

**Reglas:**

- `CtaBand` lo usan otras páginas: no cambiar sus valores por defecto, pasar props.
- Excepción a "Casos anonimizados": en esta página sí se nombran tiendas, solo las marcadas `autorizado: true`.
- Orden de secciones: Hero, FranjaLogos, FormasTrabajo, RevisionTienda, FlujoOperacion (solo si hay módulos activos), TiendasDesarrolladas, ComoTrabajamos, SoporteMensual, FaqAcordeon, CtaBand.

## i18n

Español sin prefijo (URLs de siempre), inglés bajo `/en/`. Las páginas del mapa viven en `src/app/[lang]/` con carpetas en español.

- **Configuración**: `src/lib/i18n/config.ts` (`IDIOMAS`, `IDIOMA_POR_DEFECTO`, `hasLocale`, `LOCALE_OG`, bandera `PUBLICADO_EN`). Para sumar francés: agregar `"fr"` ahí y completar lo que TypeScript marque.
- **Mapa de rutas**: `src/lib/i18n/rutas.ts`, fuente única de enlaces internos, selector de idioma, hreflang, sitemap y proxy. Cada ruta: path en español, path en inglés sin prefijo, `"solo-es"` (legales, por decisión) o `"pendiente"` (sin uso hoy). Slugs de casos iguales en ambos idiomas.
- **Proxy**: `src/proxy.ts` reescribe lo sin prefijo a `/es/...`, traduce `/en/...` con el mapa (lo que no está da 404) y manda `/es/...` con 308 a la URL sin prefijo. Sin redirección por `Accept-Language`. Excluye `api`, `_next`, `_vercel`, `opengraph-image`, `demos-ml`, `contacto` y todo lo que tenga extensión.
- **404**: `src/app/global-not-found.tsx` (`experimental.globalNotFound`), porque con el layout raíz dentro de `[lang]` el `notFound()` no renderiza el layout. Páginas con slug usan `dynamicParams = false`.
- **`PUBLICADO_EN`** (true desde 2026-11-14): `/en` indexable, en el sitemap con hreflang recíproco y x-default, selector ES | EN visible en el Header y `availableLanguage` en español e inglés. Si vuelve a false: `/en` queda con `noindex`, sale del sitemap y el selector solo se ve en Previews y local.
- **Diccionarios**: `src/content/data/i18n/` con `Record<Idioma, Tipo>` (navegación, inicio, productos-pagina, casos-pagina, ecommerce-contenido, cookies, nosotros), más `productosPorIdioma`, `casosPorIdioma` y `entradaPorIdioma` en sus archivos de datos. El español publicado no se tocó; el inglés de un objeto `as const` existente se tipa con `Textos<typeof x>` (`src/lib/i18n/tipos.ts`).
- **Revisión del inglés**: `src/content/data/i18n/revision.ts` lista los diccionarios en borrador. Un test unitario impide poner `PUBLICADO_EN` en true mientras la lista no esté vacía. Al aprobar un diccionario, quitarlo de la lista.
- **Traducido (borrador)**: home (con formulario: envía `idioma` a Make), `/en/products`, `/en/products/shopify-ecommerce`, `/en/case-studies` y cada caso, `/en/about`, Header, Footer, banner de cookies e imagen social.
- **Términos fijos del hub en inglés**: ver la cabecera de `ecommerce-contenido.ts`.
- **Prueba de restos**: `tests/e2e/i18n.spec.ts` falla si una página en inglés repite un texto de su par en español (salvo nombres propios y cifras).
- **Aviso de idioma** (`src/components/layout/AvisoIdioma.tsx`): franja bajo el Header que sugiere el otro idioma cuando el idioma principal del navegador es distinto al de la página y hay par. No redirige ni sale en el HTML del servidor; no se muestra a robots. Si el visitante lo cierra o usa el selector, se guarda en `localStorage` (`ml-idioma-elegido`) y no vuelve. Mientras se ve, ajusta `scroll-padding-top` para que los saltos a secciones no queden bajo el Header.
- **Demos y tarjeta** viven en `src/app/(sin-prefijo)/` con su propio layout raíz y siguen con `?lang=` e `IdiomaDocumento`. No moverlas a `[lang]`: en Vercel el rewrite del proxy llega a la página sin el query string y `?lang=` se pierde (con `next start` local no se ve). Probar siempre `?lang=en` en el Preview.

## Variables de entorno

| Variable | Descripción |
|---|---|
| `MAKE_WEBHOOK_URL` | URL del webhook de Make para el formulario de contacto |
| `MAKE_DEMO_ESTADO_URL` | Solo servidor. GET de Make que responde `{"enabled": true\|false}`: bandera del agente de voz Federico (`/demos-ml/agente-voz`). Si falta o falla, el demo queda apagado |
| `NEXT_PUBLIC_ELEVENLABS_AGENT_ID` | ID del agente de voz de ElevenLabs para el agente de voz Federico (`/demos-ml/agente-voz`). Se fija en el build: cambiarlo exige redeploy. Sin él, el demo queda apagado |
| `NEXT_PUBLIC_ELEVENLABS_SALUDO_AGENT_ID` | ID del agente del saludo navideño (`/demos-ml/saludo`). Se fija en el build. Sin él, el saludo queda apagado |
| `SALUDO_CODIGOS` | Solo servidor. Tipo Secret en Vercel. JSON código -> empresa del saludo navideño. Códigos de 8 a 12 caracteres `[a-z0-9]` |
| `MAKE_SALUDO_WEBHOOK_URL` | Solo servidor. Tipo Secret en Vercel. Webhook de Make que registra las autorizaciones del saludo (Ley 1581) |
| `AIRTABLE_SALUDO_TOKEN` | Solo servidor. Tipo Secret. Token personal de Airtable con `data.records:read` solo sobre la base Seguimiento de Proyectos. Sin él, solo valen los códigos de `SALUDO_CODIGOS` |
| `MAKE_SALUDO_ESTADO_URL` | Opcional, solo servidor. Bandera propia del saludo. Si falta, usa `MAKE_DEMO_ESTADO_URL` |
| `SALUDO_CIERRE` | Opcional, solo servidor. Fecha y hora de cierre del saludo, con zona. Si falta o es inválida, usa `CIERRE_SALUDO`. Cambiarla en Vercel exige redeploy |

En `.env.local` para desarrollo. Agregar en Vercel antes del deploy.

## Pendientes

1. i18n: francés más adelante. Para cambios de copy en inglés, los diccionarios están en `src/content/data/i18n/`.
2. Revisión y limpieza de etiquetas en GTM (proyecto aparte)

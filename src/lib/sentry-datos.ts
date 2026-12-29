/**
 * Datos que Sentry NO recoge en navegador, servidor ni edge. Por defecto el SDK toma cuerpos
 * de las peticiones (el formulario de contacto trae nombre, correo y teléfono), cookies y
 * parámetros de URL (?u= y ?c= de /demos-ml/agente-voz). Los errores se siguen reportando.
 */
export const DATOS_SENTRY = {
  userInfo: false,
  cookies: false,
  urlQueryParams: false,
  httpBodies: [] as [],
};

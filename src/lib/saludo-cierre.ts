/**
 * Cierre por fecha del saludo navideño (/demos-ml/saludo). Es independiente de la bandera
 * de Make a propósito: esa bandera puede ser la misma del demo de voz de Federico
 * (MAKE_DEMO_ESTADO_URL), y apagarla para retirar el saludo tumbaría el demo.
 *
 * Sin imports de runtime para que los tests unitarios la carguen con Node.
 */

/** Primer instante cerrado: el día después del festivo de Reyes en Colombia (lunes 11 de enero de 2027). */
export const CIERRE_SALUDO = "2027-01-12T00:00:00-05:00";

/** Fecha y hora con zona explícita, para que no dependa de la zona del servidor. */
const FECHA_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/;

/** Instante de cierre en ms. SALUDO_CIERRE lo cambia; si falta o es inválida, vale CIERRE_SALUDO. */
export function instanteCierre(valor: string | undefined): number {
  const v = valor?.trim();
  const ms = v && FECHA_RE.test(v) ? Date.parse(v) : NaN;
  return Number.isNaN(ms) ? Date.parse(CIERRE_SALUDO) : ms;
}

export function saludoCerrado(valor: string | undefined = process.env.SALUDO_CIERRE, ahora: number = Date.now()): boolean {
  return ahora >= instanteCierre(valor);
}

/**
 * Cielo de estrellas de fondo del saludo navideño, el mismo del banner del correo:
 * puntos blancos, dorados, turquesa y azul claro sobre un degradado azul marino.
 * Decorativo (aria-hidden). Las posiciones salen de una semilla fija para que el HTML
 * del servidor y el del navegador sean iguales. Con movimiento reducido no titila.
 */

const COLORES = ["#ffffff", "#F5B942", "#04BCA6", "#9cc0ff"] as const;
const RADIOS = [0.9, 1.2, 1.5, 2] as const;
const OPACIDADES = [0.35, 0.5, 0.7, 0.9] as const;
const TOTAL = 70;
const ANCHO = 400;
const ALTO = 800;

type Estrella = { x: number; y: number; r: number; color: string; opacidad: number; retraso: number };

/** Generador congruencial: determinista, sin Math.random. */
function generador(semilla: number): () => number {
  let s = semilla;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

function elegir<T>(lista: readonly T[], azar: number): T {
  return lista[Math.floor(azar * lista.length)];
}

function crearEstrellas(semilla: number, total: number, ancho: number, alto: number, curva: number): readonly Estrella[] {
  const azar = generador(semilla);
  return Array.from({ length: total }, () => ({
    x: Math.round(azar() * ancho),
    y: Math.round(Math.pow(azar(), curva) * alto),
    r: elegir(RADIOS, azar()),
    color: elegir(COLORES, azar()),
    opacidad: elegir(OPACIDADES, azar()),
    retraso: Math.round(azar() * 30) / 10,
  }));
}

const ESTRELLAS: readonly Estrella[] = (() => {
  const azar = generador(2026);
  return Array.from({ length: TOTAL }, () => ({
    x: Math.round(azar() * ANCHO),
    // Más densas arriba, como en el banner.
    y: Math.round(Math.pow(azar(), 1.6) * ALTO),
    r: elegir(RADIOS, azar()),
    color: elegir(COLORES, azar()),
    opacidad: elegir(OPACIDADES, azar()),
    retraso: Math.round(azar() * 30) / 10,
  }));
})();

const CSS = `
@keyframes cie-tw{0%,100%{opacity:var(--o)}50%{opacity:calc(var(--o)*.3)}}
.cie-st{animation:cie-tw 3.2s ease-in-out infinite}
@media (prefers-reduced-motion: reduce){.cie-st{animation:none}}
`;

export function CieloEstrellas() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
      style={{ background: "radial-gradient(ellipse 90% 60% at 50% 18%, #33397a 0%, #23274C 55%, #171a36 100%)" }}
    >
      <style>{CSS}</style>
      <svg className="h-full w-full" viewBox={`0 0 ${ANCHO} ${ALTO}`} preserveAspectRatio="xMidYMin slice">
        {ESTRELLAS.map((e, i) => (
          <circle
            key={i}
            className="cie-st"
            cx={e.x}
            cy={e.y}
            r={e.r}
            fill={e.color}
            opacity={e.opacidad}
            style={{ ["--o" as string]: e.opacidad, animationDelay: `${e.retraso}s` }}
          />
        ))}
      </svg>
    </div>
  );
}

/** Firmamento detrás del pesebre: más estrellas y más juntas, con los bordes difuminados. */
const FIRMAMENTO_ANCHO = 400;
const FIRMAMENTO_ALTO = 300;
const FIRMAMENTO = crearEstrellas(1225, 190, FIRMAMENTO_ANCHO, FIRMAMENTO_ALTO, 1.3);
const MASCARA = "radial-gradient(ellipse 50% 50% at 50% 45%, #000 55%, transparent 100%)";

export function FirmamentoPesebre() {
  return (
    <div
      aria-hidden="true"
      data-testid="firmamento"
      className="pointer-events-none absolute -inset-x-10 -top-6 bottom-0"
      style={{ maskImage: MASCARA, WebkitMaskImage: MASCARA }}
    >
      <svg className="h-full w-full" viewBox={`0 0 ${FIRMAMENTO_ANCHO} ${FIRMAMENTO_ALTO}`} preserveAspectRatio="xMidYMid slice">
        {FIRMAMENTO.map((e, i) => (
          <circle
            key={i}
            className="cie-st"
            cx={e.x}
            cy={e.y}
            r={e.r}
            fill={e.color}
            opacity={e.opacidad}
            style={{ ["--o" as string]: e.opacidad, animationDelay: `${e.retraso}s` }}
          />
        ))}
      </svg>
    </div>
  );
}

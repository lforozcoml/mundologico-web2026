"use client";

import { useReducedMotion } from "framer-motion";

/**
 * Pesebre en el estilo de nodos de Mundo Lógico: estrella de Belén, portal, María,
 * José y el Niño en el pesebre. Animación suave en CSS (nodos que titilan, luz que
 * recorre el portal, estrella que late y halo del Niño). Decorativo: aria-hidden.
 * Con movimiento reducido se queda quieto.
 */
const CSS = `
@keyframes pes-tw{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes pes-st{0%,100%{transform:scale(.9);opacity:.75}50%{transform:scale(1.12);opacity:1}}
@keyframes pes-fl{to{stroke-dashoffset:-66}}
.pes-anim .pes-nd{animation:pes-tw 2.6s ease-in-out infinite}
.pes-anim .pes-nd:nth-child(4n){animation-delay:.6s}
.pes-anim .pes-nd:nth-child(4n+1){animation-delay:1.2s}
.pes-anim .pes-nd:nth-child(4n+2){animation-delay:1.8s}
.pes-anim .pes-st{transform-box:fill-box;transform-origin:center;animation:pes-st 2.2s ease-in-out infinite}
.pes-anim .pes-fl{stroke-dasharray:6 60;animation:pes-fl 2.4s linear infinite}
`;

export function PesebreAnimado({ className = "" }: { className?: string }) {
  const reducido = useReducedMotion();
  return (
    <>
      <style>{CSS}</style>
      <svg
        viewBox="0 0 260 230"
        aria-hidden="true"
        data-testid="pesebre"
        className={`${reducido ? "" : "pes-anim"} ${className}`}
      >
        <path className="pes-fl" d="M130 46 L130 70" stroke="#04BCA6" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <g stroke="#176BEC" strokeWidth="2" strokeOpacity="0.6" fill="none" strokeLinecap="round">
          <path d="M50 112 L130 68 L210 112 M70 102 L70 200 M190 102 L190 200 M36 200 L224 200" />
        </g>
        <path
          className="pes-fl"
          d="M50 112 L130 68 L210 112 M36 200 L224 200"
          stroke="#04BCA6"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
        <g fill="#176BEC">
          <circle className="pes-nd" cx="50" cy="112" r="6" />
          <circle className="pes-nd" cx="90" cy="90" r="6" fill="#ffffff" />
          <circle className="pes-nd" cx="130" cy="68" r="6" fill="#04BCA6" />
          <circle className="pes-nd" cx="170" cy="90" r="6" fill="#ffffff" />
          <circle className="pes-nd" cx="210" cy="112" r="6" />
          <circle className="pes-nd" cx="36" cy="200" r="5" />
          <circle className="pes-nd" cx="70" cy="200" r="5" fill="#04BCA6" />
          <circle className="pes-nd" cx="190" cy="200" r="5" fill="#04BCA6" />
          <circle className="pes-nd" cx="224" cy="200" r="5" />
        </g>
        <g>
          <circle className="pes-nd" cx="130" cy="176" r="15" fill="none" stroke="#04BCA6" strokeWidth="2" />
        </g>
        <path d="M110 184 L150 184 L144 199 L116 199 Z" fill="none" stroke="#9cc0ff" strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx="130" cy="180" rx="11" ry="4.5" fill="#ffffff" />
        <circle cx="122" cy="176" r="4.5" fill="#ffffff" />
        <circle cx="96" cy="142" r="7" fill="#9cc0ff" />
        <path d="M96 150 L82 199 L110 199 Z" fill="#176BEC" />
        <circle cx="164" cy="136" r="7" fill="#9cc0ff" />
        <path d="M164 144 L149 199 L179 199 Z" fill="#176BEC" fillOpacity="0.75" />
        <path d="M184 124 L184 199" stroke="#9cc0ff" strokeWidth="2.5" strokeLinecap="round" />
        <path
          className="pes-st"
          d="M130 8 C132 22 136 26 150 28 C136 30 132 34 130 48 C128 34 124 30 110 28 C124 26 128 22 130 8Z"
          fill="#04BCA6"
        />
      </svg>
    </>
  );
}

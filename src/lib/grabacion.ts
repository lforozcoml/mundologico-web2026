import * as Sentry from "@sentry/nextjs";
import { puedeGrabar, readConsent } from "@/lib/consent";

/**
 * Grabación de la navegación (Sentry Replay) según la decisión de la persona.
 * Fuente de verdad: la decisión guardada (src/lib/consent.ts).
 */
let replay: ReturnType<typeof Sentry.replayIntegration> | null = null;

export function sincronizarGrabacion(): void {
  if (!puedeGrabar(readConsent())) {
    // flush: false: lo que estaba en memoria no sale del navegador.
    void replay?.stop({ flush: false });
    return;
  }
  if (replay) {
    // Volvió a aceptar en la misma visita. Si ya está activa, no hace nada.
    replay.startBuffering();
    return;
  }
  // Al agregarla aplica los porcentajes de replays* de Sentry.init.
  replay = Sentry.replayIntegration();
  Sentry.addIntegration(replay);
}

import type { Clock } from 'three';

const query =
  typeof window !== 'undefined' && 'matchMedia' in window
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

/** Pour essayer le mode sans animation sans toucher aux réglages de l'appareil : `?sans-animation` dans l'adresse. */
const FORCED = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('sans-animation');

/** Instant auquel la scène est figée quand les animations sont réduites. */
const STILL_TIME = 6;

/** Le visiteur a demandé moins d'animations dans les réglages de son appareil. */
export function prefersReducedMotion() {
  return FORCED || (query?.matches ?? false);
}

/** Heure des animations d'ambiance (houle, bateaux, nuages, feu) : figée si le visiteur veut moins d'animations. */
export function ambientTime(clock: Clock) {
  return prefersReducedMotion() ? STILL_TIME : clock.elapsedTime;
}

/** Temps écoulé depuis l'image précédente pour les animations d'ambiance : nul quand elles sont figées. */
export function ambientDelta(delta: number) {
  return prefersReducedMotion() ? 0 : delta;
}

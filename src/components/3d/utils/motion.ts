import type { Clock } from 'three';

const query =
  typeof window !== 'undefined' && 'matchMedia' in window
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

const FORCED = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('sans-animation');

const STILL_TIME = 6;

export function prefersReducedMotion() {
  return FORCED || (query?.matches ?? false);
}

export function ambientTime(clock: Clock) {
  return prefersReducedMotion() ? STILL_TIME : clock.elapsedTime;
}

export function ambientDelta(delta: number) {
  return prefersReducedMotion() ? 0 : delta;
}

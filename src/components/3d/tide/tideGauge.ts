import { useSyncExternalStore } from 'react';
import { score, SHOWN_AT } from './tideTable';

const SOUNDINGS = 3;

export type TidePhase = 'calm' | 'rising' | 'ebbing';

let phase: TidePhase = 'calm';
let count = 0;
const listeners = new Set<() => void>();

export const tide = { level: 0, surge: 0, clock: 0, bearing: 0, offing: 0, swell: 0 };

function setPhase(next: TidePhase) {
  if (next === phase) return;
  phase = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function readTidePhase() {
  return phase;
}

export function useTidePhase() {
  return useSyncExternalStore(subscribe, readTidePhase);
}

function riseTide() {
  score.time = 0;
  score.sink = -1;
  setPhase('rising');
}

export function ebbTide() {
  if (phase !== 'rising') return;
  setPhase('ebbing');
}

export function settleTide() {
  tide.level = 0;
  tide.surge = 0;
  tide.swell = 0;
  count = 0;
  setPhase('calm');
}

export function takeSounding() {
  if (phase === 'rising' && score.time < SHOWN_AT) {
    count = 0;
    return SOUNDINGS;
  }
  count += 1;
  if (count < SOUNDINGS) return count;
  count = 0;
  if (phase === 'calm') {
    riseTide();
  } else {
    ebbTide();
  }
  return SOUNDINGS;
}

function smoothstep(x: number, from: number, to: number) {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

export function tideReach(aspect: number) {
  const side = 0.08 + 0.86 * smoothstep(aspect, 0.6, 1.3) - 0.08 * smoothstep(aspect, 1.33, 1.7);
  const behind = 0.2 * smoothstep(aspect, 0.46, 0.58) * (1 - smoothstep(aspect, 1, 1.25));
  return (1 + tide.level * side) * (1 + tide.level * behind);
}

export function tideDip(aspect: number) {
  return tide.level * (0.045 * smoothstep(aspect, 0.5, 0.75) + 0.08 * (1 - smoothstep(aspect, 0.5, 0.62)));
}

export function tideSlide(aspect: number) {
  return tide.level * 0.065 * smoothstep(aspect, 1.05, 1.25) * (1 - smoothstep(aspect, 1.25, 1.45));
}

export function tideBearing(aspect: number) {
  return ((168 - 44 * smoothstep(aspect, 0.7, 1.3)) * Math.PI) / 180;
}

export function tideBerth(aspect: number) {
  return ((161 - 18 * smoothstep(aspect, 0.7, 1.3)) * Math.PI) / 180;
}

declare global {
  interface Window {
    __tide?: {
      rise: () => void;
      ebb: () => void;
      gauge: typeof tide;
      phase: () => TidePhase;
      pose?: (clip: string | null, time?: number) => void;
      hold?: (time: number | null) => void;
      model?: unknown;
    };
  }
}

if (import.meta.env.DEV) {
  window.__tide = {
    rise: () => {
      if (phase !== 'calm') return;
      riseTide();
    },
    ebb: ebbTide,
    gauge: tide,
    phase: readTidePhase,
  };
}

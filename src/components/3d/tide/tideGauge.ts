// EASTER EGG (hors évaluation, réalisé avec Claude).
// Trois clics sur le bateau de pêcheur mouillé au large du phare réveillent quelque chose juste derrière lui.
// Les noms parlent de marée pour ne pas gâcher la surprise à qui survole le code.
// Tout tient dans ce dossier : le reste du site n'en connaît que deux fichiers (Scene.tsx et CameraRig.tsx).
import { useSyncExternalStore } from 'react';
import { score, SHOWN_AT } from './tideTable';

/** Nombre de clics à faire sur le bateau. */
const SOUNDINGS = 3;

export type TidePhase = 'calm' | 'rising' | 'ebbing';

let phase: TidePhase = 'calm';
let count = 0;
const listeners = new Set<() => void>();

/**
 * Valeurs lues image par image par la scène, sans passer par React :
 * `level` assombrit le temps (0 à 1), `surge` fait sortir la chose de l'eau (0 à 1), `clock` anime ses mouvements,
 * `bearing` et `offing` disent où elle se trouve : son angle autour de l'île et sa distance au centre,
 * `swell` est la vague qu'elle soulève et qui fait tanguer le bateau du pêcheur (autour de 0).
 */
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

/** L'état de la marée, pour React. */
export function useTidePhase() {
  return useSyncExternalStore(subscribe, readTidePhase);
}

/** La marée monte : le déroulé de l'entrée repart de zéro (sinon il garderait l'instant où la précédente a fini). */
function riseTide() {
  score.time = 0;
  score.sink = -1;
  setPhase('rising');
}

/** La marée redescend : la chose replonge, puis le beau temps revient. */
export function ebbTide() {
  if (phase !== 'rising') return;
  setPhase('ebbing');
}

/** Tout est rentré dans l'ordre. */
export function settleTide() {
  tide.level = 0;
  tide.surge = 0;
  tide.swell = 0;
  count = 0;
  setPhase('calm');
}

/**
 * Un clic sur le bateau. Au troisième, la marée monte ; une fois la chose sortie et sa pancarte levée,
 * trois nouveaux clics la renvoient au fond.
 * Renvoie la force de la touche : 1, 2, puis 3 au clic qui déclenche (3 aussi pendant l'entrée).
 */
export function takeSounding() {
  // Pendant l'entrée, les clics en trop ne comptent pas. On clique souvent plus de trois fois, surtout la première
  // fois, quand la chose met un moment à se charger : au sixième clic, elle repartait avant même d'être sortie,
  // et on ne voyait que la nuit tomber et la caméra reculer.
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

/** Recul de la caméra en vue d'ensemble : vaut 1 en temps normal (lu par CameraRig.tsx). */
export function tideReach(aspect: number) {
  // Écran très en hauteur : il y a déjà la place au-dessus de l'île. Écran 4:3 : c'est là qu'il faut reculer le plus.
  const side = 0.08 + 0.86 * smoothstep(aspect, 0.6, 1.3) - 0.08 * smoothstep(aspect, 1.33, 1.7);
  // Tablette, téléphone sous la barre du navigateur, écran presque carré : la chose sort derrière l'île et
  // sa pancarte dépasserait en haut de l'image. Mesuré pour qu'elle reste entière, de 0,56 à 1,25.
  const behind = 0.2 * smoothstep(aspect, 0.46, 0.58) * (1 - smoothstep(aspect, 1, 1.25));
  return (1 + tide.level * side) * (1 + tide.level * behind);
}

/**
 * Descente de l'image pendant la marée, en part de la hauteur de l'écran (lu par CameraRig.tsx) : 0 en temps normal.
 * La pancarte arrive tout en haut de l'image, qui redescend pour la garder entière. Sauf sur un écran très en
 * hauteur, où elle a déjà sa place et où l'île se rapprocherait des bulles du bas.
 */
export function tideDip(aspect: number) {
  return tide.level * 0.045 * smoothstep(aspect, 0.5, 0.75);
}

/**
 * Glissement de l'image vers la gauche pendant la marée, en part de la largeur de l'écran (lu par CameraRig.tsx) :
 * 0 en temps normal. Sur un écran 4:3 ou à peine moins large, la chose sort tout à droite et sa pancarte
 * dépasserait du bord. Mesuré pour qu'elle reste entière, de 1,05 à 1,45 ; ailleurs, elle a déjà sa place.
 */
export function tideSlide(aspect: number) {
  return tide.level * 0.065 * smoothstep(aspect, 1.05, 1.25) * (1 - smoothstep(aspect, 1.25, 1.45));
}

/** Angle, vu de la caméra, où la marée arrive : derrière l'île sur un écran en hauteur, sur le côté sinon. */
export function tideBearing(aspect: number) {
  return ((168 - 44 * smoothstep(aspect, 0.7, 1.3)) * Math.PI) / 180;
}

/**
 * Où mouille le bateau de pêcheur, en angle autour de l'île : au large, du côté du phare, sur la ligne où
 * la marée arrive quand on regarde l'île de face. Sur un écran en hauteur il se décale vers le phare,
 * sinon l'étiquette d'un pôle le cacherait.
 */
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
      /** Fige la chose dans une de ses animations, à un instant donné ; `null` la relâche. */
      pose?: (clip: string | null, time?: number) => void;
      /** Fige l'entrée de la chose à un instant de son déroulé ; `null` la relâche. */
      hold?: (time: number | null) => void;
      /** Le modèle de la chose, pour l'examiner depuis la console. */
      model?: unknown;
    };
  }
}

// Mise au point (développement seulement), depuis la console du navigateur : window.__tide.rise() et .ebb()
// évitent les trois clics, .gauge et .phase() disent où en est la scène.
// Rien ici ne lance la marée tout seul : aucune adresse, aucun minuteur. Seuls les clics sur le bateau le font.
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

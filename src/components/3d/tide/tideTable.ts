// EASTER EGG (hors évaluation, réalisé avec Claude), voir tideGauge.ts.
// L'« horaire des marées » : en vrai, le déroulé de l'entrée de la chose, seconde par seconde.
// Le temps qu'il fait, la chose, sa pancarte et les embruns le lisent tous ici : un seul endroit à régler.
//
//   1,5 s  sa tête affleure, loin au large, et elle approche en rôdant, les yeux au ras de l'eau ;
//   5,2 s  elle jaillit, dressée ;
//   5,5 s  ses bras sortent de l'eau et se dressent ;
//   7,2 s  ils s'abattent sur la mer ;
//   7,9 s  elle se redresse et sort la pancarte de l'eau.

/**
 * Où on en est : `time` est le temps du déroulé, en secondes. Il s'arrête dès que la chose replonge,
 * pour que ce qui n'a pas encore eu lieu n'ait pas lieu. `sink` compte les secondes depuis ce moment (-1 avant).
 */
export const score = { time: 0, sink: -1 };

export const LURK_AT = 1.5;
/** Temps que met la tête à affleurer. */
export const LURK_RISE = 1.3;
export const BURST_AT = 5.2;
export const BURST_TIME = 0.45;
export const ARMS_AT = 5.5;
export const ARMS_BLEND = 0.3;

// Les instants utiles dans les animations fournies avec le modèle (en secondes de chaque animation).
/** « Movement » : de là à là, la tête reste au ras de l'eau, bras repliés dessous. */
export const PROWL_FROM = 1.6;
export const PROWL_TO = 3.1;
/** « Movement » : dressée hors de l'eau, bras encore repliés. */
export const PROWL_UP = 3.48;
/** « Splash » : les bras commencent à se lever, touchent l'eau, puis la chose se redresse. */
export const ARMS_FROM = 0.55;
export const ARMS_HIT = 2.55;
export const ARMS_LIFT = 3.3;
export const ARMS_END = 4;
/** « Splash » est joué un peu plus vite que prévu : la menace ne doit pas traîner. */
export const ARMS_SPEED = 1.15;

/** L'instant du déroulé où « Splash » en est à tel moment. */
function splashAt(clipTime: number) {
  return ARMS_AT + (clipTime - ARMS_FROM) / ARMS_SPEED;
}

export const SLAM_AT = splashAt(ARMS_HIT);
export const HOIST_AT = splashAt(ARMS_LIFT);
export const HOIST_TIME = 0.8;
/**
 * La pancarte est levée : l'entrée est finie. Avant cet instant, les clics sur le bateau ne comptent pas pour
 * renvoyer la chose au fond (voir takeSounding).
 */
export const SHOWN_AT = HOIST_AT + HOIST_TIME;
/** Le fondu vers l'animation d'attente. */
export const REST_AT = splashAt(ARMS_END - 0.6);
export const REST_BLEND = 0.6;

/** 0 avant `from`, 1 après `from + span`, en douceur entre les deux. */
export function ease(time: number, from: number, span: number) {
  const t = Math.min(1, Math.max(0, (time - from) / span));
  return t * t * (3 - 2 * t);
}

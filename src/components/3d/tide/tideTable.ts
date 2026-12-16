export const score = { time: 0, sink: -1 };

export const LURK_AT = 1.5;
export const LURK_RISE = 1.3;
export const BURST_AT = 5.2;
export const BURST_TIME = 0.45;
export const ARMS_AT = 5.5;
export const ARMS_BLEND = 0.3;

export const PROWL_FROM = 1.6;
export const PROWL_TO = 3.1;
export const PROWL_UP = 3.48;
export const ARMS_FROM = 0.55;
export const ARMS_HIT = 2.55;
export const ARMS_LIFT = 3.3;
export const ARMS_END = 4;
export const ARMS_SPEED = 1.15;

function splashAt(clipTime: number) {
  return ARMS_AT + (clipTime - ARMS_FROM) / ARMS_SPEED;
}

export const SLAM_AT = splashAt(ARMS_HIT);
export const HOIST_AT = splashAt(ARMS_LIFT);
export const HOIST_TIME = 0.8;
export const SHOWN_AT = HOIST_AT + HOIST_TIME;
export const REST_AT = splashAt(ARMS_END - 0.6);
export const REST_BLEND = 0.6;

export function ease(time: number, from: number, span: number) {
  const t = Math.min(1, Math.max(0, (time - from) / span));
  return t * t * (3 - 2 * t);
}

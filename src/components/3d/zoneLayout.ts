import type { Zone } from '../../types/zone';

export interface FocusView {
  x: number;
  z: number;
  lift: number;
  width: number;
  mobileWidth?: number;
  distance: number;
  azimuth: number;
  polar: number;
}

export interface ZoneLayout {
  color: string;
  facing: number;
  center: [number, number];
  focus: FocusView;
  bgClass: string;
  textClass: string;
}

export const ZONE_LAYOUT: Record<Zone, ZoneLayout> = {
  codacut: {
    color: '#0270e1',
    facing: -0.6,
    center: [-2.75, 1.0],
    focus: { x: -2.9, z: 1.0, lift: 0.5, width: 2.6, distance: 5.4, azimuth: -0.6, polar: 1.4 },
    bgClass: 'bg-codacut',
    textClass: 'text-codacut',
  },
  etudes: {
    color: '#e8791a',
    facing: 0.3,
    center: [0.35, -2.45],
    focus: { x: 0.45, z: -2.35, lift: 0.6, width: 2.0, mobileWidth: 2.6, distance: 5.0, azimuth: 0.0, polar: 1.43 },
    bgClass: 'bg-etudes',
    textClass: 'text-etudes',
  },
  perso: {
    color: '#12a594',
    facing: 1.22,
    center: [2.7, 0.35],
    focus: { x: 2.75, z: 0.4, lift: 0.4, width: 1.9, distance: 4.6, azimuth: 1.22, polar: 1.42 },
    bgClass: 'bg-perso',
    textClass: 'text-perso',
  },
};

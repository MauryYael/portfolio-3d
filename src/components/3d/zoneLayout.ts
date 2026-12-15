import type { Zone } from '../../types/zone';

/**
 * Placement des pôles dans la scène 3D (parcours B).
 * Les noms et sous-titres des pôles restent dans data/zones.ts (ZONE_INFO, parcours A) :
 * ce fichier ne garde que ce dont la 3D a besoin pour poser les bâtiments et cadrer la caméra.
 * Valeurs reprises de la maquette (maquette/src/data/zones.ts).
 */

export interface FocusView {
  x: number;
  z: number;
  /** Hauteur du point visé au-dessus du sol. */
  lift: number;
  /** Largeur (unités 3D) qui doit tenir entre les bulles. */
  width: number;
  /** Largeur à faire tenir sur téléphone, quand elle diffère : tout l'écran est libre, on cadre plus large. */
  mobileWidth?: number;
  distance: number;
  /** Direction d'où arrive la caméra (radians, autour de l'axe vertical). */
  azimuth: number;
  /** Angle depuis la verticale : proche de π/2, on est presque au niveau du sol. */
  polar: number;
}

export interface ZoneLayout {
  /** Couleur du pôle dans la scène (anneau de survol). */
  color: string;
  /** Angle (radians, autour de l'axe vertical) vers lequel la zone est tournée sur l'île. */
  facing: number;
  /** Centre de la zone sur l'île (x, z). */
  center: [number, number];
  /** Vue rapprochée : point visé, largeur à cadrer, distance et inclinaison de la caméra. */
  focus: FocusView;
  /** Classes Tailwind des étiquettes, écrites en entier pour que Tailwind les détecte. */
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

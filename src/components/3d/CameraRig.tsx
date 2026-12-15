import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Fog, MathUtils, PerspectiveCamera, Spherical, Vector3 } from 'three';
import { ZONE_LAYOUT } from './zoneLayout';
import type { Zone } from '../../types/zone';
import { prefersReducedMotion } from './utils/motion';
import { heightAt } from './utils/terrain';
import { tideDip, tideReach, tideSlide } from './tide/tideGauge';

interface CameraRigProps {
  activeZone: Zone | null;
  /** Une fiche est ouverte à droite (ordinateur) ou en bas (mobile). */
  isDetailOpen: boolean;
}

interface ControlsLike {
  target: Vector3;
  enabled: boolean;
}

interface Pose {
  theta: number;
  phi: number;
  radius: number;
  target: Vector3;
}

interface Tween {
  from: Pose;
  to: Pose;
  start: number;
  duration: number;
}

const ISLAND_CENTER = new Vector3(0, 0.5, 0);
const OVERVIEW_POLAR = 1.0;
const BASE_DISTANCE = 18;
const FOCUS_DURATION = 1.8;
const RETURN_DURATION = 1.4;
/** Durée du réajustement quand l'écran change de taille pendant la visite d'un pôle. */
const RESIZE_DURATION = 0.6;
const offset = new Vector3();
const spherical = new Spherical();

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/** Plus court chemin entre deux angles, dans [-π, π]. */
function angleDelta(from: number, to: number) {
  const delta = (to - from) % (Math.PI * 2);
  if (delta > Math.PI) return delta - Math.PI * 2;
  if (delta < -Math.PI) return delta + Math.PI * 2;
  return delta;
}

/** 0 sur un écran en hauteur, 1 sur un écran carré ou plus large que haut. */
function wideness(aspect: number) {
  return MathUtils.clamp((aspect - 0.7) / 0.4, 0, 1);
}

/** Pose de la vue rapprochée : devant la façade, presque au niveau du sol. */
function focusPose(
  zone: Zone,
  camera: PerspectiveCamera,
  aspect: number,
  isMobile: boolean,
  shortScreen: number,
): Pose {
  const { focus } = ZONE_LAYOUT[zone];
  const visiblePerUnit = 2 * Math.tan((camera.fov * Math.PI) / 360);
  // Part de l'écran laissée libre par les bulles : le centre sur ordinateur, toute la largeur sur mobile.
  const freeShare = isMobile ? 0.9 : 0.42;
  const width = isMobile ? (focus.mobileWidth ?? focus.width) : focus.width;
  const fitDistance = width / (freeShare * visiblePerUnit * aspect);
  return {
    theta: focus.azimuth,
    phi: focus.polar,
    // Écran bas, ou mobile carré : le bandeau de titre et les bulles prennent une bonne part de la hauteur,
    // on recule pour que le bâtiment tienne entre les deux.
    radius:
      Math.max(focus.distance, fitDistance) * (1 + Math.max(0.3 * shortScreen, isMobile ? 0.1 * wideness(aspect) : 0)),
    target: new Vector3(focus.x, heightAt(focus.x, focus.z) + focus.lift, focus.z),
  };
}

/**
 * Pilote la caméra image par image, sans passer par le state.
 * - Vue d'ensemble : OrbitControls gère la rotation, la distance s'adapte à l'écran.
 * - Zone ouverte : un trajet animé zoome vers la façade et redresse la caméra
 *   jusqu'à presque l'horizontale. Les contrôles sont coupés pendant la visite.
 */
export function CameraRig({ activeZone, isDetailOpen }: CameraRigProps) {
  const lastZone = useRef<Zone | null>(null);
  const tween = useRef<Tween | null>(null);
  const viewOffset = useRef({ x: 0, y: 0 });
  const lastSize = useRef({ width: 0, height: 0 });

  useFrame((state, delta) => {
    const { size, scene, clock } = state;
    const camera = state.camera as PerspectiveCamera;
    const controls = state.controls as unknown as ControlsLike | null;
    if (!controls) return;
    const aspect = size.width / size.height;
    const isMobile = size.width < 768;
    // Animations réduites (réglage de l'appareil) : la caméra change de vue d'un coup, sans trajet ni glissement.
    const still = prefersReducedMotion();
    // Écran en hauteur : on recule pour que l'île tienne en largeur. Les 2,2 unités en plus compensent
    // la perspective (la rive la plus proche de la caméra paraît plus large que le centre).
    // Écran bas (téléphone tenu couché) : la barre du bas et les étiquettes gardent leur taille en pixels et
    // prennent une plus grande part de la hauteur. On recule alors un peu plus (0 dès 520 px de haut, 1 à 360 px).
    const shortScreen = MathUtils.clamp((520 - size.height) / 160, 0, 1);
    // Easter egg (hors évaluation, dossier ./tide) : le dernier facteur vaut 1 tant qu'il n'est pas déclenché.
    const overviewRadius = Math.max(BASE_DISTANCE, 19.5 / aspect + 2.2) * (1 + 0.16 * shortScreen) * tideReach(aspect);

    const resized = size.width !== lastSize.current.width || size.height !== lastSize.current.height;
    lastSize.current.width = size.width;
    lastSize.current.height = size.height;

    offset.copy(camera.position).sub(controls.target);
    spherical.setFromVector3(offset);

    // La zone a changé : on part de la pose actuelle vers la nouvelle.
    if (activeZone !== lastZone.current) {
      lastZone.current = activeZone;
      controls.enabled = false;
      tween.current = {
        from: {
          theta: spherical.theta,
          phi: spherical.phi,
          radius: spherical.radius,
          target: controls.target.clone(),
        },
        to: activeZone
          ? focusPose(activeZone, camera, aspect, isMobile, shortScreen)
          : { theta: spherical.theta, phi: OVERVIEW_POLAR, radius: overviewRadius, target: ISLAND_CENTER.clone() },
        start: clock.elapsedTime,
        duration: activeZone ? FOCUS_DURATION : RETURN_DURATION,
      };
    } else if (activeZone && resized) {
      // L'écran a changé de taille pendant la visite d'un pôle (téléphone qu'on fait pivoter, fenêtre
      // redimensionnée) : la bonne distance n'est plus la même, la caméra y glisse.
      tween.current = {
        from: {
          theta: spherical.theta,
          phi: spherical.phi,
          radius: spherical.radius,
          target: controls.target.clone(),
        },
        to: focusPose(activeZone, camera, aspect, isMobile, shortScreen),
        start: clock.elapsedTime,
        duration: RESIZE_DURATION,
      };
    }

    if (tween.current) {
      const { from, to, start, duration } = tween.current;
      const t = still ? 1 : Math.min(1, (clock.elapsedTime - start) / duration);
      const e = easeInOutCubic(t);
      spherical.theta = from.theta + angleDelta(from.theta, to.theta) * e;
      spherical.phi = lerp(from.phi, to.phi, e);
      spherical.radius = lerp(from.radius, to.radius, e);
      controls.target.lerpVectors(from.target, to.target, e);
      if (t >= 1) {
        tween.current = null;
        // De retour sur la vue d'ensemble : on rend la main à l'utilisateur.
        if (!activeZone) controls.enabled = true;
      }
    } else if (!activeZone) {
      spherical.radius += (overviewRadius - spherical.radius) * (still ? 1 : 1 - Math.exp(-delta * 3));
    }

    camera.position.copy(controls.target).add(offset.setFromSpherical(spherical));
    camera.lookAt(controls.target);

    // Décalage de l'image pour dégager le bâtiment.
    // Ordinateur, fiche ouverte : la fiche est à droite, les pastilles à gauche.
    // Mobile : les bulles (ou la fiche) occupent le bas, on remonte l'image.
    // Téléphone tenu couché : la fiche s'ouvre à droite (voir index.css), on décale l'image vers la gauche.
    const ficheWidth = Math.min(31 * 16, Math.max(20 * 16, size.width * 0.38)) + 20;
    const railWidth = 84;
    const sideFiche = isMobile && size.width > size.height && size.height <= 430;
    const sideFicheWidth = Math.min(size.width * 0.58, 26 * 16) + 8;
    // Easter egg (dossier ./tide) : tideSlide vaut 0 tant qu'il n'est pas déclenché.
    let goalX = activeZone ? 0 : size.width * tideSlide(aspect);
    if (isDetailOpen && sideFiche) goalX = sideFicheWidth / 2;
    else if (isDetailOpen && !isMobile) goalX = (ficheWidth - railWidth) / 2;
    // Vue d'ensemble : l'île remonte un peu, pour que le ponton ne passe pas sous la barre du bas.
    // Mobile carré ou tenu couché : on remonte moins, sinon le toit passe sous le bandeau de titre.
    const focusY = isMobile ? size.height * (isDetailOpen && !sideFiche ? 0.3 : 0.16 - 0.11 * wideness(aspect)) : 0;
    // Easter egg (dossier ./tide) : tideDip vaut 0 tant qu'il n'est pas déclenché.
    const goalY = activeZone ? focusY : size.height * (0.04 + 0.04 * shortScreen - tideDip(aspect));
    const offsetEase = still ? 1 : 1 - Math.exp(-delta * 3.5);
    viewOffset.current.x += (goalX - viewOffset.current.x) * offsetEase;
    viewOffset.current.y += (goalY - viewOffset.current.y) * offsetEase;
    camera.setViewOffset(size.width, size.height, viewOffset.current.x, viewOffset.current.y, size.width, size.height);

    if (scene.fog instanceof Fog) {
      scene.fog.near = spherical.radius + 4;
      scene.fog.far = spherical.radius + 40;
    }
  });

  return null;
}

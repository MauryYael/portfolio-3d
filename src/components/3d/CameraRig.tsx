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
const RESIZE_DURATION = 0.6;
const offset = new Vector3();
const spherical = new Spherical();

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

function angleDelta(from: number, to: number) {
  const delta = (to - from) % (Math.PI * 2);
  if (delta > Math.PI) return delta - Math.PI * 2;
  if (delta < -Math.PI) return delta + Math.PI * 2;
  return delta;
}

function wideness(aspect: number) {
  return MathUtils.clamp((aspect - 0.7) / 0.4, 0, 1);
}

function focusPose(
  zone: Zone,
  camera: PerspectiveCamera,
  aspect: number,
  isMobile: boolean,
  shortScreen: number,
): Pose {
  const { focus } = ZONE_LAYOUT[zone];
  const visiblePerUnit = 2 * Math.tan((camera.fov * Math.PI) / 360);
  const freeShare = isMobile ? 0.9 : 0.42;
  const width = isMobile ? (focus.mobileWidth ?? focus.width) : focus.width;
  const fitDistance = width / (freeShare * visiblePerUnit * aspect);
  return {
    theta: focus.azimuth,
    phi: focus.polar,
    radius:
      Math.max(focus.distance, fitDistance) * (1 + Math.max(0.3 * shortScreen, isMobile ? 0.1 * wideness(aspect) : 0)),
    target: new Vector3(focus.x, heightAt(focus.x, focus.z) + focus.lift, focus.z),
  };
}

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
    const still = prefersReducedMotion();
    const shortScreen = MathUtils.clamp((520 - size.height) / 160, 0, 1);
    const overviewRadius = Math.max(BASE_DISTANCE, 19.5 / aspect + 2.2) * (1 + 0.16 * shortScreen) * tideReach(aspect);

    const resized = size.width !== lastSize.current.width || size.height !== lastSize.current.height;
    lastSize.current.width = size.width;
    lastSize.current.height = size.height;

    offset.copy(camera.position).sub(controls.target);
    spherical.setFromVector3(offset);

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
        if (!activeZone) controls.enabled = true;
      }
    } else if (!activeZone) {
      spherical.radius += (overviewRadius - spherical.radius) * (still ? 1 : 1 - Math.exp(-delta * 3));
    }

    camera.position.copy(controls.target).add(offset.setFromSpherical(spherical));
    camera.lookAt(controls.target);

    const ficheWidth = Math.min(31 * 16, Math.max(20 * 16, size.width * 0.38)) + 20;
    const railWidth = 84;
    const sideFiche = isMobile && size.width > size.height && size.height <= 430;
    const sideFicheWidth = Math.min(size.width * 0.58, 26 * 16) + 8;
    let goalX = activeZone ? 0 : size.width * tideSlide(aspect);
    if (isDetailOpen && sideFiche) goalX = sideFicheWidth / 2;
    else if (isDetailOpen && !isMobile) goalX = (ficheWidth - railWidth) / 2;
    const focusY = isMobile ? size.height * (isDetailOpen && !sideFiche ? 0.3 : 0.16 - 0.11 * wideness(aspect)) : 0;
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

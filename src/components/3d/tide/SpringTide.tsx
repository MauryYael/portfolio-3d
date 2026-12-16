import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  BackSide,
  Color,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  RingGeometry,
  Vector3,
} from 'three';
import type { Scene } from 'three';
import { ambientTime, prefersReducedMotion } from '../utils/motion';
import { waveHeight } from '../utils/waves';
import { Spindrift } from './Spindrift';
import { ebbTide, readTidePhase, settleTide, tide, tideBearing } from './tideGauge';
import { BURST_AT, BURST_TIME, LURK_AT, LURK_RISE, SLAM_AT, ease, score } from './tideTable';
import { Undertow } from './Undertow';

const DARKEN_TIME = 3;
const CLOUDS_OFF = 0.2;
const CLOUDS_TIME = 1.7;
const BOLTS = [1, BURST_AT + 0.05, SLAM_AT];
const JOLT_TIME = 0.55;
const JOLT = 5;
const JOLT_ZOOM = 0.016;
const STAY = 27;
const SINK_TIME = 5;
const CLEAR_START = 3.2;
const CLEAR_TIME = 4.2;

const FAR = 18.5;
const NEAR = 12.8;
const GIRTH = 0.875;
const DEPTH = 8.4;
const LURK_DEPTH = 2.7;

const NIGHT = new Color('#11303d');
const NIGHT_SKY = new Color('#5e8794');
const NIGHT_GROUND = new Color('#142c2a');
const MOONLIGHT = new Color('#93c9c4');
const INK = new Color('#7f9da6');
const SKY_DIM = new Color('#1a2f3a');
const FOAM_DIM = new Color('#6f9299');
const BOLT = new Color('#bfe2ea');
const WHITE = new Color('#ffffff');
const CLOUD_GLOW = 0xd6e9f5;

interface Weather {
  background: Color | null;
  backgroundFrom: Color;
  fog: Fog | null;
  fogFrom: Color;
  hemisphere: HemisphereLight | null;
  hemisphereFrom: { intensity: number; sky: Color; ground: Color };
  sun: DirectionalLight | null;
  sunFrom: { intensity: number; color: Color };
  sky: MeshBasicMaterial | null;
  sea: MeshStandardMaterial | null;
  clouds: MeshStandardMaterial | null;
  cloudsFrom: number;
  cloudBank: Mesh[];
  foams: { material: MeshBasicMaterial; from: Color }[];
}

let held: number | null = null;
if (import.meta.env.DEV && window.__tide) {
  window.__tide.hold = (time) => {
    held = time;
  };
}

let weather: Weather | null = null;
let veil: HTMLDivElement | null = null;
let frame: HTMLCanvasElement | null = null;

function readWeather(scene: Scene): Weather {
  const found: Weather = {
    background: scene.background instanceof Color ? scene.background : null,
    backgroundFrom: new Color(),
    fog: scene.fog instanceof Fog ? scene.fog : null,
    fogFrom: new Color(),
    hemisphere: null,
    hemisphereFrom: { intensity: 1, sky: new Color(), ground: new Color() },
    sun: null,
    sunFrom: { intensity: 1, color: new Color() },
    sky: null,
    sea: null,
    clouds: null,
    cloudsFrom: 0,
    cloudBank: [],
    foams: [],
  };
  if (found.background) found.backgroundFrom.copy(found.background);
  if (found.fog) found.fogFrom.copy(found.fog.color);

  const seen = new Set<unknown>();
  scene.traverse((object) => {
    if (object instanceof HemisphereLight) {
      found.hemisphere = object;
      found.hemisphereFrom.intensity = object.intensity;
      found.hemisphereFrom.sky.copy(object.color);
      found.hemisphereFrom.ground.copy(object.groundColor);
    } else if (object instanceof DirectionalLight) {
      found.sun = object;
      found.sunFrom.intensity = object.intensity;
      found.sunFrom.color.copy(object.color);
    } else if (object instanceof Mesh) {
      const material: unknown = object.material;
      if (material instanceof MeshStandardMaterial && material.emissive.getHex() === CLOUD_GLOW) {
        found.cloudBank.push(object);
      }
      if (seen.has(material)) return;
      seen.add(material);
      if (material instanceof MeshBasicMaterial) {
        if (material.side === BackSide && !material.fog) found.sky = material;
        else if (material.transparent && material.color.getHex() === 0xffffff) {
          found.foams.push({ material, from: material.color.clone() });
        }
      } else if (material instanceof MeshStandardMaterial) {
        if (material.transparent && object.geometry.attributes.color?.itemSize === 4) found.sea = material;
        else if (material.emissive.getHex() === CLOUD_GLOW) {
          found.clouds = material;
          found.cloudsFrom = material.emissiveIntensity;
        }
      }
    }
  });
  return found;
}

const CLOUD_AT = new Vector3();
const CLOUD_SIZE = new Vector3();

function sweepClouds(found: Weather, bare: number) {
  const count = found.cloudBank.length;
  found.cloudBank.forEach((cloud, index) => {
    cloud.matrixAutoUpdate = bare <= 0;
    if (bare <= 0) {
      cloud.visible = true;
      return;
    }
    const lag = (((index * 5) % count) / count) * 0.35;
    const left = 1 - MathUtils.smoothstep(bare, lag, lag + 0.65);
    cloud.visible = left > 0.001;
    CLOUD_AT.copy(cloud.position);
    CLOUD_AT.y += 1.4 * (1 - left);
    cloud.matrix.compose(CLOUD_AT, cloud.quaternion, CLOUD_SIZE.copy(cloud.scale).multiplyScalar(left));
    cloud.matrixWorldNeedsUpdate = true;
  });
}

function paintWeather(found: Weather, level: number, bolt: number, bare: number) {
  found.background
    ?.copy(found.backgroundFrom)
    .lerp(NIGHT, level)
    .lerp(BOLT, bolt * 0.35);
  found.fog?.color
    .copy(found.fogFrom)
    .lerp(NIGHT, level)
    .lerp(BOLT, bolt * 0.35);
  if (found.hemisphere) {
    found.hemisphere.intensity = MathUtils.lerp(found.hemisphereFrom.intensity, 0.62, level) + bolt * 1.1;
    found.hemisphere.color.copy(found.hemisphereFrom.sky).lerp(NIGHT_SKY, level);
    found.hemisphere.groundColor.copy(found.hemisphereFrom.ground).lerp(NIGHT_GROUND, level);
  }
  if (found.sun) {
    found.sun.intensity = MathUtils.lerp(found.sunFrom.intensity, 0.75, level) + bolt * 3.2;
    found.sun.color.copy(found.sunFrom.color).lerp(MOONLIGHT, level);
  }
  found.sky?.color.copy(WHITE).lerp(SKY_DIM, level);
  found.sea?.color.copy(WHITE).lerp(INK, level);
  if (found.clouds) found.clouds.emissiveIntensity = found.cloudsFrom * (1 - 0.85 * level);
  for (const foam of found.foams) foam.material.color.copy(foam.from).lerp(FOAM_DIM, level);
  sweepClouds(found, bare);
}

function angleDelta(from: number, to: number) {
  const delta = (to - from) % (Math.PI * 2);
  if (delta > Math.PI) return delta - Math.PI * 2;
  if (delta < -Math.PI) return delta + Math.PI * 2;
  return delta;
}

const WASH = new RingGeometry(0.93, 1, 40).rotateX(-Math.PI / 2);
const WASH_COUNT = 3;

export default function SpringTide() {
  const gl = useThree((state) => state.gl);
  const fieldRef = useRef<Group>(null);
  const rigRef = useRef<Group>(null);
  const washRef = useRef<Group>(null);
  const sprayRef = useRef<Group>(null);
  const timeline = useRef({
    time: 0,
    ebbAt: -1,
    bearing: null as number | null,
    yaw: Math.PI,
    boltAt: -10,
    bolts: 0,
    nextBolt: BOLTS[0],
    jolting: false,
  });

  useEffect(() => {
    const host = gl.domElement.parentElement;
    if (!host) return;
    const element = document.createElement('div');
    element.setAttribute('aria-hidden', 'true');
    element.style.cssText =
      'position:absolute;inset:0;pointer-events:none;opacity:0;' +
      'background:radial-gradient(ellipse at 50% 45%,rgba(4,12,16,0) 40%,rgba(4,12,16,0.7) 100%)';
    host.appendChild(element);
    veil = element;
    frame = gl.domElement;
    return () => {
      element.remove();
      veil = null;
      if (frame) frame.style.transform = '';
      frame = null;
      if (weather) paintWeather(weather, 0, 0, 0);
      weather = null;
    };
  }, [gl]);

  useFrame((state, delta) => {
    const { scene, camera, size, clock } = state;
    state.invalidate();
    const line = timeline.current;
    const still = prefersReducedMotion();
    line.time += Math.min(delta, 0.1);
    const time = line.time;

    if (readTidePhase() === 'rising' && time > STAY) ebbTide();
    if (readTidePhase() === 'ebbing' && line.ebbAt < 0) line.ebbAt = time;
    const sinking = line.ebbAt < 0 ? 0 : time - line.ebbAt;

    if (line.ebbAt < 0) score.time = still ? 99 : (held ?? time);
    score.sink = line.ebbAt < 0 ? -1 : sinking;
    const act = score.time;

    let level = line.ebbAt < 0 ? 1 : 0;
    let afloat = level;
    let bare = level;
    if (!still) {
      const clearing = 1 - MathUtils.smoothstep(sinking, CLEAR_START, CLEAR_START + CLEAR_TIME);
      level = MathUtils.smoothstep(time, 0, DARKEN_TIME) * clearing;
      bare = MathUtils.smoothstep(time, CLOUDS_OFF, CLOUDS_OFF + CLOUDS_TIME) * clearing;
      afloat = 1 - MathUtils.smootherstep(sinking, 0, SINK_TIME);
    }
    const glide = MathUtils.smootherstep(act, LURK_AT, BURST_AT + 0.3);
    const breach = ease(act, LURK_AT, LURK_RISE);
    const reared = ease(act, BURST_AT, BURST_TIME);
    const surge = glide * afloat;
    tide.level = level;
    tide.surge = surge;
    tide.clock = still ? 6 : time;

    let bolt = 0;
    if (!still) {
      if (time >= line.nextBolt && line.ebbAt < 0) {
        line.boltAt = time;
        line.bolts += 1;
        line.nextBolt = BOLTS[line.bolts] ?? time + 5 + Math.random() * 5;
      }
      const since = time - line.boltAt;
      if (since >= 0 && since < 1) {
        bolt = Math.max(Math.exp(-since / 0.07), since > 0.22 ? 0.75 * Math.exp(-(since - 0.22) / 0.13) : 0);
      }
    }

    weather ??= readWeather(scene);
    paintWeather(weather, level, bolt * level, bare);
    if (veil) veil.style.opacity = String(level);

    const sinceBurst = act - BURST_AT;
    const sinceSlam = act - SLAM_AT;
    const jolt =
      still || line.ebbAt >= 0 || sinceSlam < 0 || sinceSlam > JOLT_TIME ? 0 : (1 - sinceSlam / JOLT_TIME) ** 2;
    const rock = (since: number) => (since < 0 ? 0 : Math.exp(-2.6 * since) * Math.sin(10 * since));
    tide.swell = still ? 0 : (0.6 * rock(sinceBurst - 0.35) + rock(sinceSlam - 0.3)) * afloat;
    if (frame && (jolt > 0 || line.jolting)) {
      const zoom = JOLT_ZOOM * jolt;
      const x = Math.sin(time * 61) * Math.min(JOLT * jolt, (zoom * frame.clientWidth) / 2);
      const y = Math.cos(time * 47) * Math.min(JOLT * 0.8 * jolt, (zoom * frame.clientHeight) / 2);
      frame.style.transform =
        jolt > 0 ? `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(1 + zoom).toFixed(4)})` : '';
      line.jolting = jolt > 0;
    }

    const field = fieldRef.current;
    const rig = rigRef.current;
    if (field && rig) {
      if (line.bearing === null) {
        line.bearing = Math.atan2(camera.position.x, camera.position.z) + tideBearing(size.width / size.height);
        field.rotation.y = line.bearing;
      }
      const radius = MathUtils.lerp(FAR, NEAR, surge);
      const lively = still ? 0 : afloat;
      const pop = sinceBurst < 0 ? 0 : 0.6 * Math.exp(-3.2 * sinceBurst) * Math.sin(7 * sinceBurst);
      const dip = sinceSlam < 0 ? 0 : -0.45 * Math.exp(-4 * sinceSlam) * Math.sin(9 * sinceSlam);
      const shake = sinceBurst < 0 ? 0 : Math.sin(time * 38) * 0.14 * Math.exp(-3.5 * sinceBurst);
      const bob = 0.09 * Math.sin(time * 0.9);
      rig.visible = afloat > 0.001 && act >= LURK_AT;
      rig.position.set(
        shake * lively,
        -LURK_DEPTH * (1 - breach) - DEPTH * (1 - afloat) + (pop + dip + bob) * lively,
        radius,
      );
      const x = Math.sin(line.bearing) * radius;
      const z = Math.cos(line.bearing) * radius;
      tide.bearing = line.bearing;
      tide.offing = radius;
      const wanted = Math.atan2(camera.position.x - x, camera.position.z - z) - line.bearing;
      line.yaw += angleDelta(line.yaw, wanted) * (still ? 1 : 1 - Math.exp(-delta * 0.9));
      rig.rotation.set(0.1 * reared * afloat, line.yaw, 0);

      const wash = washRef.current;
      if (wash) {
        wash.position.set(0, waveHeight(x, z, ambientTime(clock)) + 0.05, radius);
        wash.children.forEach((ring, index) => {
          const spread = still ? index / WASH_COUNT : (time / 3.2 + index / WASH_COUNT) % 1;
          ring.scale.setScalar((2.4 + 4.4 * spread) * (0.5 + 0.5 * reared));
          const material = (ring as Mesh).material as MeshBasicMaterial;
          material.opacity = 0.32 * (1 - spread) ** 2 * breach * afloat;
        });
        sprayRef.current?.position.copy(wash.position);
      }
    }

    if (line.ebbAt >= 0 && (still || sinking > CLEAR_START + CLEAR_TIME + 0.1)) {
      paintWeather(weather, 0, 0, 0);
      weather = null;
      settleTide();
    }
  });

  return (
    <group ref={fieldRef}>
      <group ref={rigRef} visible={false} scale={GIRTH}>
        <Undertow />
      </group>

      <group ref={washRef}>
        {Array.from({ length: WASH_COUNT }, (_, index) => (
          <mesh key={index} geometry={WASH}>
            <meshBasicMaterial color="#b9d8d4" transparent opacity={0} depthWrite={false} />
          </mesh>
        ))}
      </group>

      <group ref={sprayRef}>
        <Spindrift />
      </group>
    </group>
  );
}

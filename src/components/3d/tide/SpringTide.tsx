// EASTER EGG (hors évaluation, réalisé avec Claude), voir tideGauge.ts.
// La « grande marée » : le ciel se couvre, la mer noircit, et quelque chose sort de l'eau à côté de l'île.
// Ce fichier règle le temps qu'il fait et le déroulé ; la chose elle-même est dans Undertow.tsx.
// Rien n'est modifié dans les autres fichiers de la scène : les lumières, le ciel, la mer et les nuages sont
// retrouvés ici, assombris ou dissipés, puis remis exactement comme avant.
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

// Le temps qu'il fait, en secondes. L'entrée de la chose, elle, est réglée dans tideTable.ts.
const DARKEN_TIME = 3;
/** Les nuages se dissipent dès que la nuit tombe : le ciel est vide quand la chose montre sa tête. */
const CLOUDS_OFF = 0.2;
const CLOUDS_TIME = 1.7;
/** Les éclairs calés sur l'entrée : un lointain pour annoncer, un quand elle jaillit, un quand ses bras s'abattent. */
const BOLTS = [1, BURST_AT + 0.05, SLAM_AT];
/** La secousse de l'image quand les bras s'abattent : durée, ampleur en pixels, et de combien l'image grossit. */
const JOLT_TIME = 0.55;
const JOLT = 5;
const JOLT_ZOOM = 0.016;
/** Au bout de ce temps, la chose replonge d'elle-même. */
const STAY = 27;
const SINK_TIME = 5;
const CLEAR_START = 3.2;
const CLEAR_TIME = 4.2;

// La chose arrive du large en rôdant, puis jaillit près de l'île ; distances au centre de l'île.
// Elle reste assez loin pour que ses bras claquent sur l'eau au bord de la plage, pas sur les bâtiments.
const FAR = 18.5;
const NEAR = 12.8;
/** Sa taille : 1 pour la taille d'origine d'Undertow.tsx. */
const GIRTH = 0.875;
/** Profondeur où elle retourne en replongeant. */
const DEPTH = 8.4;
/** Ce qu'il faut l'enfoncer, tête au ras de l'eau, pour qu'on ne voie plus rien. */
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
/** La lueur des nuages (Clouds.tsx) : c'est à elle qu'on les reconnaît. */
const CLOUD_GLOW = 0xd6e9f5;

/** Ce qui fait le beau temps de la scène, et ses valeurs d'origine. */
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
  /** Chaque nuage du ciel, pour les dissiper un par un. */
  cloudBank: Mesh[];
  foams: { material: MeshBasicMaterial; from: Color }[];
}

/** Mise au point (développement) : fige l'entrée à un instant de son déroulé, voir window.__tide.hold. */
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
      // Tous les nuages partagent le même matériau : c'est à sa lueur qu'on les reconnaît, un par un.
      if (material instanceof MeshStandardMaterial && material.emissive.getHex() === CLOUD_GLOW) {
        found.cloudBank.push(object);
      }
      if (seen.has(material)) return;
      seen.add(material);
      if (material instanceof MeshBasicMaterial) {
        // Le dôme du ciel se voit de l'intérieur ; l'écume, les sillages et les éclats de soleil sont blancs.
        if (material.side === BackSide && !material.fog) found.sky = material;
        else if (material.transparent && material.color.getHex() === 0xffffff) {
          found.foams.push({ material, from: material.color.clone() });
        }
      } else if (material instanceof MeshStandardMaterial) {
        // La mer est le seul maillage dont les couleurs portent une transparence.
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

/**
 * Dissipe les nuages : `bare` va de 0 (ils sont là) à 1 (ciel vide). Chacun part un peu après le précédent,
 * en rétrécissant et en montant. Clouds.tsx continue de régler leur place et leur taille : on dessine seulement
 * le nuage plus petit à partir de ces valeurs, sans les modifier.
 */
function sweepClouds(found: Weather, bare: number) {
  const count = found.cloudBank.length;
  found.cloudBank.forEach((cloud, index) => {
    // Revenu à zéro : three recalcule de nouveau la place du nuage tout seul, comme avant.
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

/**
 * Règle le temps : `level` va du beau temps (0) à la nuit d'orage (1), `bolt` est l'éclat d'un éclair,
 * `bare` dit où en sont les nuages (0 : tous là, 1 : ciel vide).
 */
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

/** Plus court chemin entre deux angles. */
function angleDelta(from: number, to: number) {
  const delta = (to - from) % (Math.PI * 2);
  if (delta > Math.PI) return delta - Math.PI * 2;
  if (delta < -Math.PI) return delta + Math.PI * 2;
  return delta;
}

// Les ronds d'eau qui s'écartent de la chose : un anneau couché, redessiné à trois tailles.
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

  // Un voile sombre sur les bords de l'image, posé par-dessus le canevas (sous l'interface).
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
      // Quoi qu'il arrive, le beau temps est rétabli en partant.
      if (weather) paintWeather(weather, 0, 0, 0);
      weather = null;
    };
  }, [gl]);

  useFrame((state, delta) => {
    const { scene, camera, size, clock } = state;
    // Sans carte graphique, l'île n'est redessinée qu'à la demande (voir RestWhenIdle) : tant que la marée est haute,
    // on demande l'image suivante.
    state.invalidate();
    const line = timeline.current;
    const still = prefersReducedMotion();
    line.time += Math.min(delta, 0.1);
    const time = line.time;

    if (readTidePhase() === 'rising' && time > STAY) ebbTide();
    if (readTidePhase() === 'ebbing' && line.ebbAt < 0) line.ebbAt = time;
    const sinking = line.ebbAt < 0 ? 0 : time - line.ebbAt;

    // Le déroulé de l'entrée avance tant qu'elle n'a pas replongé.
    if (line.ebbAt < 0) score.time = still ? 99 : (held ?? time);
    score.sink = line.ebbAt < 0 ? -1 : sinking;
    const act = score.time;

    // Animations réduites : tout change d'un coup, sans montée, sans éclairs ni balancement.
    let level = line.ebbAt < 0 ? 1 : 0;
    /** Elle est là (1) ou repartie au fond (0). */
    let afloat = level;
    /** Le ciel a perdu ses nuages (1) ou les a retrouvés (0). */
    let bare = level;
    if (!still) {
      const clearing = 1 - MathUtils.smoothstep(sinking, CLEAR_START, CLEAR_START + CLEAR_TIME);
      level = MathUtils.smoothstep(time, 0, DARKEN_TIME) * clearing;
      bare = MathUtils.smoothstep(time, CLOUDS_OFF, CLOUDS_OFF + CLOUDS_TIME) * clearing;
      afloat = 1 - MathUtils.smootherstep(sinking, 0, SINK_TIME);
    }
    /** L'approche, du large jusqu'à l'île ; puis la tête qui affleure ; puis le corps dressé hors de l'eau. */
    const glide = MathUtils.smootherstep(act, LURK_AT, BURST_AT + 0.3);
    const breach = ease(act, LURK_AT, LURK_RISE);
    const reared = ease(act, BURST_AT, BURST_TIME);
    const surge = glide * afloat;
    tide.level = level;
    tide.surge = surge;
    tide.clock = still ? 6 : time;

    // Des éclairs calés sur l'entrée, puis d'autres au hasard. Chacun est un double éclat bref.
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

    // Quand les bras s'abattent, l'image tremble un instant. Elle grossit un peu en même temps, et ne bouge jamais
    // plus que ce que ce grossissement cache : ses bords ne se montrent pas, même sur un petit écran.
    const sinceBurst = act - BURST_AT;
    const sinceSlam = act - SLAM_AT;
    const jolt =
      still || line.ebbAt >= 0 || sinceSlam < 0 || sinceSlam > JOLT_TIME ? 0 : (1 - sinceSlam / JOLT_TIME) ** 2;
    // La vague de chaque choc met un instant à atteindre le bateau du pêcheur, qui tangue (TideWatch.tsx).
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
      // Au premier instant : il sort du côté que la caméra regarde, et fait d'abord face à l'île.
      if (line.bearing === null) {
        line.bearing = Math.atan2(camera.position.x, camera.position.z) + tideBearing(size.width / size.height);
        field.rotation.y = line.bearing;
      }
      const radius = MathUtils.lerp(FAR, NEAR, surge);
      // Elle jaillit : un sursaut vers le haut et un frisson. Ses bras s'abattent : elle s'enfonce un peu sous le coup.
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
      // Puis il se tourne lentement vers celui qui regarde, et se penche.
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
          // Tant qu'elle rôde, les ronds sont petits : il n'y a qu'une tête qui dépasse.
          ring.scale.setScalar((2.4 + 4.4 * spread) * (0.5 + 0.5 * reared));
          const material = (ring as Mesh).material as MeshBasicMaterial;
          material.opacity = 0.32 * (1 - spread) ** 2 * breach * afloat;
        });
        sprayRef.current?.position.copy(wash.position);
      }
    }

    // La chose a replongé et le temps s'est levé : on remet tout en ordre.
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

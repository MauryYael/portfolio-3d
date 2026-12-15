// EASTER EGG (hors évaluation, réalisé avec Claude), voir tideGauge.ts.
// Le « courant de fond » : en vrai, le kraken. Un modèle articulé qui joue ses propres animations :
// il rôde la tête au ras de l'eau puis jaillit (Movement), dresse ses bras et les abat sur la mer (Splash),
// reste là en les remuant (Idle), puis plonge (Submerge). Le déroulé est réglé dans tideTable.ts.
// Au bout d'un bras, il brandit une pancarte (Semaphore.tsx).
// Modèle : « The Kraken » de Fabian van Dorst, Sketchfab, licence CC BY 4.0 (voir public/models/CREDITS.txt).
import { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import {
  AnimationClip,
  AnimationMixer,
  Group,
  MathUtils,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  PropertyBinding,
  Vector3,
} from 'three';
import type { AnimationAction, Object3D } from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { prefersReducedMotion } from '../utils/motion';
import { Semaphore } from './Semaphore';
import {
  ARMS_AT,
  ARMS_BLEND,
  ARMS_END,
  ARMS_FROM,
  ARMS_SPEED,
  BURST_AT,
  BURST_TIME,
  LURK_AT,
  PROWL_FROM,
  PROWL_TO,
  PROWL_UP,
  REST_AT,
  REST_BLEND,
  ease,
  score,
} from './tideTable';

const URL = '/models/tide/undertow.glb';
/** Le modèle est taillé en milliers d'unités : on le ramène à l'échelle de l'île. */
const SCALE = 0.0024;
/** Dans le fichier, la surface de l'eau est à cette hauteur et le corps est à peu près centré ici. */
const WATERLINE = 194.4;
const CENTER_X = -190;
const CENTER_Z = 440;
/** Fournis avec le modèle mais inutiles ici : une copie du squelette par animation, et un carré d'eau. */
const SPARE = ['Submerge', 'Spin', 'Movement', 'Splash', 'Idle', 'Water'];

/** « Submerge » fait replonger puis ressortir la tête : on l'arrête quand tout est sous l'eau. */
const DIVE_END = 2.9;
/** Durée des fondus entre deux animations, en secondes. */
const BLEND = 0.6;

/** L'os du bout du bras qui tient la pancarte (les noms du modèle sont en néerlandais : « rechts », à droite). */
const SIGN_ARM = 'rechts_2_2_7_0521';

type Mode = 'posed' | 'still' | 'played';

/** Mise au point (développement) : fige une animation à un instant donné, voir window.__tide.pose. */
let posed: { clip: string; time: number } | null = null;
if (import.meta.env.DEV && window.__tide) {
  window.__tide.pose = (clip, time = 0) => {
    posed = clip === null ? null : { clip, time };
  };
}

/** Une copie du modèle prête à l'emploi, avec ses animations réduites aux os qui servent. */
function prepare(scene: Object3D, clips: AnimationClip[]) {
  const model = clone(scene);
  for (const name of SPARE) model.getObjectByName(name)?.removeFromParent();
  model.traverse((child) => {
    if (!(child instanceof Mesh)) return;
    // Les os l'emmènent loin de sa boîte d'origine : sans cela il disparaîtrait au bord de l'image.
    child.frustumCulled = false;
    // Peint à la main : il garde ses couleurs dans la nuit en s'éclairant un peu lui-même.
    const material = (child.material as MeshStandardMaterial).clone();
    material.metalness = 0;
    material.roughness = 0.8;
    material.emissive.set('#ffffff');
    material.emissiveMap = material.map;
    material.emissiveIntensity = 0.3;
    child.material = material;
  });
  model.scale.setScalar(SCALE);
  model.position.set(-CENTER_X * SCALE, -WATERLINE * SCALE, -CENTER_Z * SCALE);

  const mixer = new AnimationMixer(model);
  const actions: Record<string, AnimationAction> = {};
  for (const clip of clips) {
    const tracks = clip.tracks.filter(
      (track) => model.getObjectByName(PropertyBinding.parseTrackName(track.name).nodeName) !== undefined,
    );
    actions[clip.name] = mixer.clipAction(new AnimationClip(clip.name, clip.duration, tracks));
  }
  return { model, mixer, actions, signArm: model.getObjectByName(SIGN_ARM) ?? model };
}

/** Place une animation à un instant précis, avec le poids qu'elle a dans le mélange. */
function cue(action: AnimationAction, time: number, weight: number) {
  if (!action.isScheduled()) action.play();
  action.setEffectiveTimeScale(0).setEffectiveWeight(weight);
  action.time = time;
}

/**
 * La pose de la chose à un instant du déroulé. Tout est calculé à partir de cet instant : rien ne dépend de
 * l'image précédente, on peut donc sauter n'importe où dans le temps.
 * `sink` compte les secondes depuis qu'elle replonge (-1 sinon).
 */
function conduct(actions: Record<string, AnimationAction>, time: number, sink: number) {
  const toArms = ease(time, ARMS_AT, ARMS_BLEND);
  const toRest = ease(time, REST_AT, REST_BLEND);
  // Si elle n'a pas encore jailli, elle s'enfonce comme elle est venue : pas de plongeon.
  const dive = sink >= 0 && time >= BURST_AT ? ease(sink, 0, BLEND) : 0;

  // Elle rôde, la tête au ras de l'eau, puis se dresse d'un coup.
  const prowl = MathUtils.clamp((time - LURK_AT) / (BURST_AT - LURK_AT), 0, 1);
  const leap = MathUtils.clamp((time - BURST_AT) / BURST_TIME, 0, 1);
  const moving =
    time < BURST_AT
      ? MathUtils.lerp(PROWL_FROM, PROWL_TO, prowl)
      : MathUtils.lerp(PROWL_TO, PROWL_UP, 1 - (1 - leap) ** 2);
  cue(actions.Movement, moving, (1 - toArms) * (1 - dive));

  // Ses bras sortent, se dressent, s'abattent, et elle se redresse.
  const striking = MathUtils.clamp(ARMS_FROM + (time - ARMS_AT) * ARMS_SPEED, ARMS_FROM, ARMS_END - 0.001);
  cue(actions.Splash, striking, toArms * (1 - toRest) * (1 - dive));

  // Puis elle reste là, en remuant les bras.
  const idle = actions.Idle;
  cue(idle, Math.max(0, time - REST_AT) % idle.getClip().duration, toRest * (1 - dive));

  cue(actions.Submerge, MathUtils.clamp(sink, 0, DIVE_END), dive);
}

const inverse = new Matrix4();
const berth = new Matrix4();

/**
 * Position d'un os dans le repère du groupe qui contient le modèle, où que ce groupe se trouve.
 * Ce qu'on y accroche est rangé à côté du modèle : il garde sa taille, alors que le modèle est très réduit.
 */
function findBerth(model: Object3D, bone: Object3D, target: Vector3) {
  berth.copy(model.matrix).multiply(inverse.copy(model.matrixWorld).invert()).multiply(bone.matrixWorld);
  return target.setFromMatrixPosition(berth);
}

const grip = new Vector3();

export function Undertow() {
  const { scene, animations } = useGLTF(URL);
  const { model, mixer, actions, signArm } = useMemo(() => prepare(scene, animations), [scene, animations]);
  const mode = useRef<Mode | null>(null);
  const signRef = useRef<Group>(null);

  useEffect(() => {
    if (import.meta.env.DEV && window.__tide) window.__tide.model = model;
    return () => {
      mixer.stopAllAction();
      model.traverse((child) => {
        if (child instanceof Mesh) (child.material as MeshStandardMaterial).dispose();
      });
    };
  }, [model, mixer]);

  useFrame(() => {
    const wanted: Mode = posed ? 'posed' : prefersReducedMotion() ? 'still' : 'played';
    if (mode.current !== wanted) {
      mixer.stopAllAction();
      mode.current = wanted;
    }

    if (posed) {
      actions[posed.clip].setEffectiveTimeScale(1).setEffectiveWeight(1).play();
      mixer.setTime(posed.time);
    } else if (wanted === 'still') {
      // Animations réduites : une seule pose, sans mouvement.
      actions.Idle.setEffectiveTimeScale(1).setEffectiveWeight(1).play();
      mixer.update(0);
    } else {
      conduct(actions, score.time, score.sink);
      mixer.update(0);
    }

    // Les os ont bougé : la pancarte suit le bout du bras, mais reste droite et tournée vers celui qui regarde.
    model.updateMatrixWorld(true);
    signRef.current?.position.copy(findBerth(model, signArm, grip));
  });

  return (
    <>
      <primitive object={model} />
      <group ref={signRef}>
        <Semaphore />
      </group>
    </>
  );
}

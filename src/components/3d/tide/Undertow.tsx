// EASTER EGG (hors évaluation, réalisé avec Claude), voir tideGauge.ts.
// Le « courant de fond » : en vrai, le kraken. Un modèle articulé qui joue ses propres animations :
// il rôde la tête au ras de l'eau puis jaillit (Movement), dresse ses bras et les abat sur la mer (Splash),
// reste là en les remuant, chaque bras à son rythme (Idle), puis plonge (Submerge).
// Le déroulé est réglé dans tideTable.ts.
// Au bout d'un bras, il brandit une pancarte (Semaphore.tsx).
// Modèle : « The Kraken » de Fabian van Dorst, Sketchfab, licence CC BY 4.0 (attribution obligatoire) :
// https://sketchfab.com/3d-models/the-kraken-55d900af1bfa460fb0f9304ab9fc594b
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
import type { AnimationAction, KeyframeTrack, Object3D } from 'three';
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

// « Idle », les bras qui remuent, est un aller-retour : sa seconde moitié rejoue la première à l'envers, et elle
// repart d'un coup sec à chaque boucle. Jouée telle quelle, on dirait une vidéo passée à l'endroit puis à l'envers.
// On ne se sert donc que de la première moitié, et on s'y promène en douceur : deux balancements lents et mêlés,
// qui ne retombent jamais ensemble. La vitesse s'annule à chaque demi-tour, et les demi-tours ne se font jamais
// au même endroit. Pour chaque balancement : sa part (le total fait 1), puis sa durée en secondes.
// Des durées plus longues donnent des bras plus lents.
const SWAY = [
  [0.62, 8.6],
  [0.38, 5.3],
];

// Dans « Idle », tous les bras bougent ensemble, ce qui aide à voir l'aller-retour. Chaque bras la joue donc
// pour son compte : en avance sur les autres (jusqu'à SPREAD secondes) et un peu plus ou moins vite (PACE).
// Le bras qui tient la pancarte garde le rythme d'origine : c'est lui qu'on regarde quand elle sort de l'eau.
const SPREAD = 9.7;
const PACE = [0.85, 1.15];

/** Un bras (ou le corps) et sa façon de jouer « Idle ». */
interface Limb {
  action: AnimationAction;
  shift: number;
  pace: number;
}

/** Où en est « Idle » (de 0 à 1 sur sa première moitié) quand elle remue les bras depuis `since` secondes. */
function sway(since: number) {
  let swing = 0;
  for (const [share, period] of SWAY) swing += share * Math.cos((since * Math.PI * 2) / period);
  return (1 - swing) / 2;
}

/** L'os du bout du bras qui tient la pancarte (les noms du modèle sont en néerlandais : « rechts », à droite). */
const SIGN_ARM = 'rechts_2_2_7_0521';

/**
 * L'os d'où partent les huit bras et le corps : en remontant un bras, le premier à avoir plusieurs enfants.
 * On le cherche ainsi plutôt que par son nom, que le chargement du modèle numérote à sa façon.
 */
function findHub(tip: Object3D) {
  let hub: Object3D | null = tip;
  while (hub && hub.children.length < 2) hub = hub.parent;
  return hub;
}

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
  const limbs: Limb[] = [];
  const signArm = model.getObjectByName(SIGN_ARM) ?? model;
  const hub = findHub(signArm);
  for (const clip of clips) {
    const tracks = clip.tracks.filter(
      (track) => model.getObjectByName(PropertyBinding.parseTrackName(track.name).nodeName) !== undefined,
    );
    actions[clip.name] = mixer.clipAction(new AnimationClip(clip.name, clip.duration, tracks));
    if (clip.name !== 'Idle') continue;

    // « Idle » est aussi découpée membre par membre : à chacun les pistes des os de sa chaîne.
    const shares = new Map<Object3D | undefined, KeyframeTrack[]>();
    for (const track of tracks) {
      let limb = model.getObjectByName(PropertyBinding.parseTrackName(track.name).nodeName);
      while (limb && limb.parent !== hub) limb = limb.parent ?? undefined;
      shares.set(limb, [...(shares.get(limb) ?? []), track]);
    }
    let index = 0;
    for (const [limb, share] of shares) {
      index += 1;
      // Le nombre d'or étale les décalages : deux bras voisins ne se retrouvent jamais proches.
      const steady = limb === undefined || limb.getObjectByName(SIGN_ARM) !== undefined;
      limbs.push({
        action: mixer.clipAction(new AnimationClip(`${clip.name}:${index}`, clip.duration, share)),
        shift: steady ? 0 : ((index * 0.618) % 1) * SPREAD,
        pace: steady ? 1 : MathUtils.lerp(PACE[0], PACE[1], (index * 0.382 + 0.3) % 1),
      });
    }
  }
  return { model, mixer, actions, limbs, signArm };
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
function conduct(actions: Record<string, AnimationAction>, limbs: Limb[], time: number, sink: number) {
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

  // Puis elle reste là, en remuant les bras, sans à-coup (voir SWAY) et chacun à son rythme (voir SPREAD).
  const since = Math.max(0, time - REST_AT);
  for (const { action, shift, pace } of limbs) {
    cue(action, sway(since * pace + shift) * (action.getClip().duration / 2), toRest * (1 - dive));
  }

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
  const { model, mixer, actions, limbs, signArm } = useMemo(() => prepare(scene, animations), [scene, animations]);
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
      conduct(actions, limbs, score.time, score.sink);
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

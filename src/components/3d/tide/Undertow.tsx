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
const SCALE = 0.0024;
const WATERLINE = 194.4;
const CENTER_X = -190;
const CENTER_Z = 440;
const SPARE = ['Submerge', 'Spin', 'Movement', 'Splash', 'Idle', 'Water'];

const DIVE_END = 2.9;
const BLEND = 0.6;

const SWAY = [
  [0.62, 8.6],
  [0.38, 5.3],
];

const SPREAD = 9.7;
const PACE = [0.85, 1.15];

interface Limb {
  action: AnimationAction;
  shift: number;
  pace: number;
}

function sway(since: number) {
  let swing = 0;
  for (const [share, period] of SWAY) swing += share * Math.cos((since * Math.PI * 2) / period);
  return (1 - swing) / 2;
}

const SIGNS = [
  { arm: 'rechts_2_2_7_0521', notice: '/tide/notice.webp', phase: 0 },
  { arm: 'links_2_2_7_0492', notice: '/tide/notice-2.webp', phase: 2.1 },
];

function findHub(tip: Object3D) {
  let hub: Object3D | null = tip;
  while (hub && hub.children.length < 2) hub = hub.parent;
  return hub;
}

type Mode = 'posed' | 'still' | 'played';

let posed: { clip: string; time: number } | null = null;
if (import.meta.env.DEV && window.__tide) {
  window.__tide.pose = (clip, time = 0) => {
    posed = clip === null ? null : { clip, time };
  };
}

function prepare(scene: Object3D, clips: AnimationClip[]) {
  const model = clone(scene);
  for (const name of SPARE) model.getObjectByName(name)?.removeFromParent();
  model.traverse((child) => {
    if (!(child instanceof Mesh)) return;
    child.frustumCulled = false;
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
  const signArms = SIGNS.map((sign) => model.getObjectByName(sign.arm) ?? model);
  const hub = findHub(signArms[0]);
  for (const clip of clips) {
    const tracks = clip.tracks.filter(
      (track) => model.getObjectByName(PropertyBinding.parseTrackName(track.name).nodeName) !== undefined,
    );
    actions[clip.name] = mixer.clipAction(new AnimationClip(clip.name, clip.duration, tracks));
    if (clip.name !== 'Idle') continue;

    const shares = new Map<Object3D | undefined, KeyframeTrack[]>();
    for (const track of tracks) {
      let limb = model.getObjectByName(PropertyBinding.parseTrackName(track.name).nodeName);
      while (limb && limb.parent !== hub) limb = limb.parent ?? undefined;
      shares.set(limb, [...(shares.get(limb) ?? []), track]);
    }
    let index = 0;
    for (const [limb, share] of shares) {
      index += 1;
      const steady = limb === undefined || SIGNS.some((sign) => limb.getObjectByName(sign.arm) !== undefined);
      limbs.push({
        action: mixer.clipAction(new AnimationClip(`${clip.name}:${index}`, clip.duration, share)),
        shift: steady ? 0 : ((index * 0.618) % 1) * SPREAD,
        pace: steady ? 1 : MathUtils.lerp(PACE[0], PACE[1], (index * 0.382 + 0.3) % 1),
      });
    }
  }
  return { model, mixer, actions, limbs, signArms };
}

function cue(action: AnimationAction, time: number, weight: number) {
  if (!action.isScheduled()) action.play();
  action.setEffectiveTimeScale(0).setEffectiveWeight(weight);
  action.time = time;
}

function conduct(actions: Record<string, AnimationAction>, limbs: Limb[], time: number, sink: number) {
  const toArms = ease(time, ARMS_AT, ARMS_BLEND);
  const toRest = ease(time, REST_AT, REST_BLEND);
  const dive = sink >= 0 && time >= BURST_AT ? ease(sink, 0, BLEND) : 0;

  const prowl = MathUtils.clamp((time - LURK_AT) / (BURST_AT - LURK_AT), 0, 1);
  const leap = MathUtils.clamp((time - BURST_AT) / BURST_TIME, 0, 1);
  const moving =
    time < BURST_AT
      ? MathUtils.lerp(PROWL_FROM, PROWL_TO, prowl)
      : MathUtils.lerp(PROWL_TO, PROWL_UP, 1 - (1 - leap) ** 2);
  cue(actions.Movement, moving, (1 - toArms) * (1 - dive));

  const striking = MathUtils.clamp(ARMS_FROM + (time - ARMS_AT) * ARMS_SPEED, ARMS_FROM, ARMS_END - 0.001);
  cue(actions.Splash, striking, toArms * (1 - toRest) * (1 - dive));

  const since = Math.max(0, time - REST_AT);
  for (const { action, shift, pace } of limbs) {
    cue(action, sway(since * pace + shift) * (action.getClip().duration / 2), toRest * (1 - dive));
  }

  cue(actions.Submerge, MathUtils.clamp(sink, 0, DIVE_END), dive);
}

const inverse = new Matrix4();
const berth = new Matrix4();

function findBerth(model: Object3D, bone: Object3D, target: Vector3) {
  berth.copy(model.matrix).multiply(inverse.copy(model.matrixWorld).invert()).multiply(bone.matrixWorld);
  return target.setFromMatrixPosition(berth);
}

const grip = new Vector3();

export function Undertow() {
  const { scene, animations } = useGLTF(URL);
  const { model, mixer, actions, limbs, signArms } = useMemo(() => prepare(scene, animations), [scene, animations]);
  const mode = useRef<Mode | null>(null);
  const signRefs = useRef<(Group | null)[]>([]);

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
      actions.Idle.setEffectiveTimeScale(1).setEffectiveWeight(1).play();
      mixer.update(0);
    } else {
      conduct(actions, limbs, score.time, score.sink);
      mixer.update(0);
    }

    model.updateMatrixWorld(true);
    signArms.forEach((arm, index) => {
      signRefs.current[index]?.position.copy(findBerth(model, arm, grip));
    });
  });

  return (
    <>
      <primitive object={model} />
      {SIGNS.map((sign, index) => (
        <group
          key={sign.arm}
          ref={(group) => {
            signRefs.current[index] = group;
          }}
        >
          <Semaphore src={sign.notice} phase={sign.phase} />
        </group>
      ))}
    </>
  );
}

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { IcosahedronGeometry, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, RingGeometry } from 'three';
import { prefersReducedMotion } from '../utils/motion';
import { tide } from './tideGauge';
import { BURST_AT, SLAM_AT, score } from './tideTable';

const GRAVITY = 17;

interface Beat {
  at: number;
  drops: number;
  from: number;
  to: number;
  up: [number, number];
  out: number;
  wave: [number, number, number];
}

const BEATS: Beat[] = [
  { at: BURST_AT, drops: 30, from: 0.7, to: 1.9, up: [6.5, 11.5], out: 2.4, wave: [1.2, 7.5, 1.2] },
  { at: SLAM_AT, drops: 46, from: 2.2, to: 6.6, up: [4.5, 9], out: 2, wave: [2.6, 11.5, 1.4] },
];

interface Drop {
  beat: number;
  angle: number;
  reach: number;
  out: number;
  up: number;
  size: number;
  delay: number;
}

function scatter() {
  let seed = 20261214;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const drops: Drop[] = [];
  BEATS.forEach((beat, index) => {
    for (let i = 0; i < beat.drops; i++) {
      drops.push({
        beat: index,
        angle: ((i + next() * 0.8) / beat.drops) * Math.PI * 2,
        reach: beat.from + (beat.to - beat.from) * next(),
        out: beat.out * (0.25 + 0.75 * next()),
        up: beat.up[0] + (beat.up[1] - beat.up[0]) * next(),
        size: 0.08 + 0.13 * next(),
        delay: 0.12 * next(),
      });
    }
  });
  return drops;
}

const DROPS = scatter();
const DROP = new IcosahedronGeometry(1, 0);
const WAVE = new RingGeometry(0.9, 1, 48).rotateX(-Math.PI / 2);
const spot = new Object3D();

export function Spindrift() {
  const dropsRef = useRef<InstancedMesh>(null);
  const wavesRef = useRef<(Mesh | null)[]>([]);
  const struck = useRef<number[]>(BEATS.map(() => -1));

  useFrame(() => {
    const drops = dropsRef.current;
    if (!drops) return;
    const still = prefersReducedMotion();
    BEATS.forEach((beat, index) => {
      if (struck.current[index] < 0 && !still && score.time >= beat.at) struck.current[index] = tide.clock;
    });

    DROPS.forEach((drop, index) => {
      const since = struck.current[drop.beat];
      const age = since < 0 ? -1 : tide.clock - since - drop.delay;
      const height = drop.up * age - 0.5 * GRAVITY * age * age;
      if (age <= 0 || height < -0.15) {
        spot.scale.setScalar(0);
      } else {
        const reach = drop.reach + drop.out * age;
        spot.position.set(Math.cos(drop.angle) * reach, height, Math.sin(drop.angle) * reach);
        spot.rotation.set(age * 5, age * 3 + index, 0);
        spot.scale.setScalar(
          drop.size * Math.min(1, age * 10) * (1 - 0.45 * Math.min(1, (age * GRAVITY) / (2 * drop.up))),
        );
      }
      spot.updateMatrix();
      drops.setMatrixAt(index, spot.matrix);
    });
    drops.instanceMatrix.needsUpdate = true;

    BEATS.forEach((beat, index) => {
      const wave = wavesRef.current[index];
      if (!wave) return;
      const since = struck.current[index];
      const spread = since < 0 ? 1 : (tide.clock - since) / beat.wave[2];
      wave.visible = spread < 1;
      if (!wave.visible) return;
      const eased = 1 - (1 - spread) ** 2.2;
      wave.scale.setScalar(beat.wave[0] + (beat.wave[1] - beat.wave[0]) * eased);
      (wave.material as MeshBasicMaterial).opacity = 0.6 * (1 - spread) ** 1.6;
    });
  });

  return (
    <>
      <instancedMesh ref={dropsRef} args={[DROP, undefined, DROPS.length]} frustumCulled={false}>
        <meshBasicMaterial color="#9cc6c9" />
      </instancedMesh>
      {BEATS.map((_, index) => (
        <mesh
          key={index}
          ref={(mesh) => {
            wavesRef.current[index] = mesh;
          }}
          geometry={WAVE}
          visible={false}
        >
          <meshBasicMaterial color="#c4e2de" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
}

import { useRef } from 'react';
import { useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Group, MathUtils } from 'three';
import type { WebGLProgramParametersWithUniforms } from 'three';
import { prefersReducedMotion } from '../utils/motion';
import { tide } from './tideGauge';
import { HOIST_AT, HOIST_TIME, score } from './tideTable';

const WIDTH = 2.88;
const HEIGHT = 3.84;
const MARGIN = 0.08;
const RISE = 0.4 + HEIGHT / 2;

const LIFT = 2.4;
const lift = { value: 0 };

function bringForward(shader: WebGLProgramParametersWithUniforms) {
  shader.uniforms.tideLift = lift;
  shader.vertexShader = shader.vertexShader
    .replace(
      '#include <common>',
      `#include <common>
      uniform float tideLift;`,
    )
    .replace(
      '#include <project_vertex>',
      `#include <project_vertex>
      vec4 tideNearer = projectionMatrix * (mvPosition + vec4(0.0, 0.0, min(tideLift, -0.5 * mvPosition.z), 0.0));
      gl_Position.z = tideNearer.z / tideNearer.w * gl_Position.w;`,
    );
}

function spring(x: number) {
  const t = Math.min(1, Math.max(0, x)) - 1;
  return 1 + 2.70158 * t * t * t + 1.70158 * t * t;
}

interface SemaphoreProps {
  src: string;
  phase?: number;
}

export function Semaphore({ src, phase = 0 }: SemaphoreProps) {
  const boardRef = useRef<Group>(null);
  const notice = useTexture(src, (loaded) => {
    loaded.anisotropy = 8;
  });

  useFrame(() => {
    const board = boardRef.current;
    if (!board) return;
    const still = prefersReducedMotion();
    const sway = still ? 0 : 1;
    const hoist = still ? 1 : spring((score.time - HOIST_AT) / HOIST_TIME);
    board.visible = hoist > 0.002;
    board.scale.setScalar(Math.max(hoist, 0.002));
    lift.value = LIFT * MathUtils.clamp(hoist, 0, 1);
    board.rotation.x = -0.22 + sway * 0.05 * Math.sin(tide.clock * 1.1 + phase);
    board.rotation.z = sway * 0.09 * Math.sin(tide.clock * 0.8 + 0.6 + phase);
  });

  return (
    <group ref={boardRef}>
      <mesh position={[0, 0.7, -0.1]}>
        <boxGeometry args={[0.14, 2.6, 0.14]} />
        <meshStandardMaterial color="#8b6844" roughness={0.9} emissive="#8b6844" emissiveIntensity={0.15} />
      </mesh>
      <group position={[0, RISE, 0]}>
        <mesh>
          <boxGeometry args={[WIDTH + MARGIN * 2, HEIGHT + MARGIN * 2, 0.07]} />
          <meshStandardMaterial
            color="#c9a878"
            roughness={0.95}
            emissive="#c9a878"
            emissiveIntensity={0.22}
            onBeforeCompile={bringForward}
          />
        </mesh>
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[WIDTH, HEIGHT]} />
          <meshStandardMaterial
            map={notice}
            emissiveMap={notice}
            emissive="#ffffff"
            emissiveIntensity={0.42}
            roughness={0.95}
            onBeforeCompile={bringForward}
          />
        </mesh>
      </group>
    </group>
  );
}

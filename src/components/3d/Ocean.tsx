import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferGeometry, Color, Float32BufferAttribute } from 'three';
import type { WebGLProgramParametersWithUniforms } from 'three';
import { ambientTime } from './utils/motion';
import { heightAt } from './utils/terrain';
import { WAVE_GLSL } from './utils/waves';

const SEGMENTS = 144;
const INNER_RADIUS = 2.6;
const FINE_RADIUS = 11;
const OUTER_RADIUS = 120;

const SHALLOW = new Color('#74d3d2');
const MIDDLE = new Color('#4dbbd4');
const DEEP = new Color('#3aa3c9');

function smoothstep(e0: number, e1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function createOceanGeometry() {
  const radii: number[] = [];
  for (let r = INNER_RADIUS; r < FINE_RADIUS; r += 0.26) radii.push(r);
  for (let r = FINE_RADIUS; r < OUTER_RADIUS; r *= 1.09) radii.push(r);
  radii.push(OUTER_RADIUS);

  const positions: number[] = [];
  const colors: number[] = [];
  const color = new Color();
  radii.forEach((radius, ring) => {
    for (let j = 0; j < SEGMENTS; j++) {
      const angle = ((j + (ring % 2) * 0.5) / SEGMENTS) * Math.PI * 2;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      positions.push(x, 0, z);
      const depth = Math.max(0, -heightAt(x, z));
      color
        .copy(SHALLOW)
        .lerp(MIDDLE, smoothstep(0, 0.5, depth))
        .lerp(DEEP, smoothstep(0.4, 2.2, depth));
      colors.push(color.r, color.g, color.b, 0.5 + 0.38 * smoothstep(0, 0.9, depth));
    }
  });

  const indices: number[] = [];
  for (let ring = 0; ring < radii.length - 1; ring++) {
    for (let j = 0; j < SEGMENTS; j++) {
      const next = (j + 1) % SEGMENTS;
      const a = ring * SEGMENTS + j;
      const b = ring * SEGMENTS + next;
      const c = (ring + 1) * SEGMENTS + j;
      const d = (ring + 1) * SEGMENTS + next;
      if (ring % 2 === 0) indices.push(a, b, c, b, d, c);
      else indices.push(a, d, c, a, b, d);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 4));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

const waveTime = { value: 0 };

function raiseSwell(shader: WebGLProgramParametersWithUniforms) {
  shader.uniforms.waveTime = waveTime;
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', `#include <common>\n${WAVE_GLSL}`)
    .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y = waveHeight(transformed.xz);');
}

export function Ocean() {
  const geometry = useMemo(() => createOceanGeometry(), []);

  useFrame(({ clock }) => {
    waveTime.value = ambientTime(clock);
  });

  return (
    <>
      <mesh geometry={geometry} receiveShadow>
        <meshStandardMaterial
          vertexColors
          flatShading
          roughness={0.35}
          metalness={0}
          transparent
          onBeforeCompile={raiseSwell}
        />
      </mesh>
      <mesh position={[0, -2.7, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[OUTER_RADIUS, 48]} />
        <meshStandardMaterial color="#1f6f96" roughness={1} />
      </mesh>
    </>
  );
}

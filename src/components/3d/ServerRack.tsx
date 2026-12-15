import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Texture } from 'three';
import { MeshStandardMaterial } from 'three';
import { ambientTime } from './utils/motion';

type Vec3 = [number, number, number];

interface ServerRackProps {
  position: Vec3;
  faceTexture: Texture;
  phase: number;
}

const WIDTH = 0.19;
const HEIGHT = 0.46;
const DEPTH = 0.26;

/** Baie de serveurs : un caisson sombre dont la façade scintille. */
export function ServerRack({ position, faceTexture, phase }: ServerRackProps) {
  const faceRef = useRef<MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    if (faceRef.current) {
      faceRef.current.emissiveIntensity = 0.9 + 0.5 * Math.sin(ambientTime(clock) * 4.3 + phase);
    }
  });

  return (
    <group position={position}>
      <mesh position={[0, HEIGHT / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[WIDTH, HEIGHT, DEPTH]} />
        <meshStandardMaterial color="#2b3445" roughness={0.7} />
      </mesh>
      <mesh position={[0, HEIGHT + 0.012, 0]} castShadow>
        <boxGeometry args={[WIDTH + 0.02, 0.024, DEPTH + 0.02]} />
        <meshStandardMaterial color="#5d6470" roughness={0.7} />
      </mesh>
      <mesh position={[0, HEIGHT / 2, DEPTH / 2 + 0.002]}>
        <planeGeometry args={[WIDTH - 0.02, HEIGHT - 0.03]} />
        <meshStandardMaterial
          ref={faceRef}
          map={faceTexture}
          emissiveMap={faceTexture}
          emissive="#ffffff"
          emissiveIntensity={1}
          roughness={0.5}
        />
      </mesh>
      {/* Dos de la baie : porte arrière, ouïes d'aération et goulotte de câbles */}
      <mesh position={[0, HEIGHT / 2, -DEPTH / 2 - 0.004]}>
        <boxGeometry args={[WIDTH - 0.03, HEIGHT - 0.05, 0.008]} />
        <meshStandardMaterial color="#56617a" roughness={0.7} />
      </mesh>
      {[0.1, 0.2, 0.3, 0.38].map((y) => (
        <mesh key={y} position={[0, y, -DEPTH / 2 - 0.009]}>
          <boxGeometry args={[WIDTH - 0.07, 0.022, 0.004]} />
          <meshStandardMaterial color="#8d97ab" roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[WIDTH / 2 - 0.02, HEIGHT / 2, -DEPTH / 2 - 0.012]}>
        <boxGeometry args={[0.016, HEIGHT - 0.06, 0.012]} />
        <meshStandardMaterial color="#e8791a" roughness={0.6} />
      </mesh>
    </group>
  );
}

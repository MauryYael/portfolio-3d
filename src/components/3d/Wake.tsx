import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferGeometry, DoubleSide, Float32BufferAttribute, Mesh } from 'three';
import { ambientTime } from './utils/motion';
import { waveHeight } from './utils/waves';

interface WakeProps {
  /** Rayon du cercle que décrit le bateau autour de l'île. */
  radius: number;
  /** Sens de rotation de l'orbite : 1 si son angle augmente, -1 s'il diminue. */
  direction: number;
  /** Longueur du sillage, mesurée le long du cercle. */
  length: number;
  /** Écartement des deux branches au bout du sillage. */
  spread: number;
  /** Distance entre le centre du bateau et sa poupe : le sillage commence là. */
  stern: number;
}

const STEPS = 12;

/**
 * Les deux branches d'écume, en « V », couchées sur le cercle que suit le bateau.
 * Chaque sommet porte sa transparence : l'écume s'efface en s'éloignant de la poupe.
 */
function createWakeGeometry({ radius, direction, length, spread, stern }: WakeProps) {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  [-1, 1].forEach((arm, armIndex) => {
    for (let step = 0; step <= STEPS; step += 1) {
      const progress = step / STEPS;
      const angle = (stern + progress * length) / radius;
      const center = radius + arm * (0.04 + (spread / 2) * Math.pow(progress, 0.8));
      const half = 0.02 + 0.035 * progress;
      for (const edge of [-1, 1]) {
        const distance = center + edge * half;
        positions.push(Math.cos(angle) * distance, 0, direction * Math.sin(angle) * distance);
        colors.push(1, 1, 1, 0.8 * Math.pow(1 - progress, 1.3));
      }
      if (step < STEPS) {
        const first = (armIndex * (STEPS + 1) + step) * 2;
        indices.push(first, first + 1, first + 2, first + 1, first + 3, first + 2);
      }
    }
  });

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 4));
  geometry.setIndex(indices);
  return geometry;
}

/**
 * Sillage d'un bateau qui tourne autour de l'île. À placer dans le groupe qui porte l'orbite,
 * là où le bateau se trouve en [rayon, 0, 0] : le sillage reste alors derrière lui, sur sa trajectoire.
 */
export function Wake(props: WakeProps) {
  const { radius, direction, length, spread, stern } = props;
  const meshRef = useRef<Mesh>(null);
  const geometry = useMemo(
    () => createWakeGeometry({ radius, direction, length, spread, stern }),
    [radius, direction, length, spread, stern],
  );

  // Chaque sommet suit la houle : sans cela, les vagues passeraient par-dessus l'écume.
  // Mutation d'un attribut de géométrie dans useFrame, hors du rendu (ch. 7).
  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const turn = mesh.parent?.rotation.y ?? 0;
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    const positions = mesh.geometry.attributes.position;
    for (let index = 0; index < positions.count; index += 1) {
      const x = positions.getX(index);
      const z = positions.getZ(index);
      // Position du sommet dans le monde, une fois l'orbite tournée.
      positions.setY(index, waveHeight(x * cos + z * sin, z * cos - x * sin, ambientTime(clock)) + 0.02);
    }
    positions.needsUpdate = true;
  });

  return (
    <mesh ref={meshRef} geometry={geometry} renderOrder={1} frustumCulled={false}>
      <meshBasicMaterial color="#ffffff" vertexColors transparent depthWrite={false} side={DoubleSide} />
    </mesh>
  );
}

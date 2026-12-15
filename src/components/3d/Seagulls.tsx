import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group } from 'three';
import { ambientTime } from './utils/motion';

interface Gull {
  /** Centre du cercle de vol. */
  centerX: number;
  centerZ: number;
  radius: number;
  height: number;
  /** Vitesse angulaire : le signe donne le sens de rotation. */
  speed: number;
  phase: number;
}

// Valeurs fixes plutôt que Math.random() : le rendu reste pur (ch. 7).
const GULLS: Gull[] = [
  { centerX: 3.6, centerZ: -0.8, radius: 1.5, height: 3.5, speed: 0.42, phase: 0 },
  { centerX: 3.4, centerZ: -0.6, radius: 2.1, height: 3.9, speed: 0.34, phase: 2.4 },
  { centerX: 2.6, centerZ: 3.4, radius: 1.7, height: 3.1, speed: -0.38, phase: 1.1 },
  { centerX: -3.2, centerZ: 1.6, radius: 2.3, height: 3.7, speed: -0.3, phase: 4 },
  { centerX: 0.2, centerZ: -3.2, radius: 2.6, height: 4.3, speed: 0.27, phase: 5.2 },
];

const WING = 0.13;

/** Quelques mouettes qui tournent au-dessus de l'île en battant des ailes. */
export function Seagulls() {
  const flockRef = useRef<Group>(null);

  // Position, cap et battement d'ailes : mutations via la ref, hors du rendu (ch. 7).
  useFrame(({ clock }) => {
    const flock = flockRef.current;
    if (!flock) return;
    const time = ambientTime(clock);

    flock.children.forEach((bird, index) => {
      const gull = GULLS[index];
      const angle = gull.phase + time * gull.speed;
      bird.position.set(
        gull.centerX + Math.cos(angle) * gull.radius,
        gull.height + Math.sin(time * 0.6 + gull.phase) * 0.18,
        gull.centerZ + Math.sin(angle) * gull.radius,
      );
      // Le bec suit la tangente du cercle, l'oiseau penche vers l'intérieur du virage.
      bird.rotation.y = -angle + (gull.speed > 0 ? Math.PI : 0);
      bird.rotation.z = gull.speed > 0 ? -0.22 : 0.22;

      const flap = Math.sin(time * 7 + gull.phase * 3) * 0.5 + 0.12;
      bird.children[0].rotation.x = flap;
      bird.children[1].rotation.x = -flap;
    });
  });

  return (
    <group ref={flockRef}>
      {GULLS.map((gull) => (
        // L'oiseau vole vers +x ; ses ailes s'étendent en z et pivotent autour du corps.
        <group key={gull.phase}>
          {[1, -1].map((side) => (
            <group key={side}>
              <mesh position={[0, 0, (side * WING) / 2]}>
                <boxGeometry args={[0.05, 0.006, WING]} />
                <meshStandardMaterial color="#ffffff" roughness={0.9} />
              </mesh>
              <mesh position={[-0.004, 0, side * (WING - 0.012)]}>
                <boxGeometry args={[0.036, 0.007, 0.03]} />
                <meshStandardMaterial color="#3b4252" roughness={0.9} />
              </mesh>
            </group>
          ))}
          <mesh scale={[1.9, 0.75, 0.8]}>
            <icosahedronGeometry args={[0.024, 0]} />
            <meshStandardMaterial color="#f6f4ee" flatShading roughness={0.9} />
          </mesh>
          <mesh position={[0.05, 0, 0]}>
            <boxGeometry args={[0.02, 0.008, 0.008]} />
            <meshStandardMaterial color="#e8a53a" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

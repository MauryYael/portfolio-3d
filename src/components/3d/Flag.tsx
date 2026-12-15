import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group } from 'three';
import { ambientTime } from './utils/motion';

type Vec3 = [number, number, number];

interface FlagProps {
  position: Vec3;
  height?: number;
  color: string;
  /** Couleur de la bande du bas. */
  stripe?: string;
  /** Direction du vent : l'angle vers lequel flotte le tissu. */
  wind?: number;
}

/** Un mât et son drapeau, qui bat doucement au vent. */
export function Flag({ position, height = 1, color, stripe = '#fbf8f1', wind = -0.5 }: FlagProps) {
  const clothRef = useRef<Group>(null);

  // Le tissu pivote autour du mât : mutation via la ref, hors du rendu (ch. 7).
  useFrame(({ clock }) => {
    if (clothRef.current) clothRef.current.rotation.y = wind + Math.sin(ambientTime(clock) * 1.6) * 0.22;
  });

  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow>
        <cylinderGeometry args={[0.011, 0.016, height, 6]} />
        <meshStandardMaterial color="#c8ccd3" roughness={0.5} />
      </mesh>
      <mesh position={[0, height + 0.012, 0]}>
        <sphereGeometry args={[0.022, 8, 6]} />
        <meshStandardMaterial color="#d9b24a" roughness={0.4} />
      </mesh>
      <group ref={clothRef} position={[0, height - 0.13, 0]} userData={{ dynamic: true }}>
        <mesh position={[0.17, 0.035, 0]} castShadow>
          <boxGeometry args={[0.32, 0.13, 0.01]} />
          <meshStandardMaterial color={color} roughness={0.8} />
        </mesh>
        <mesh position={[0.17, -0.06, 0]} castShadow>
          <boxGeometry args={[0.32, 0.06, 0.01]} />
          <meshStandardMaterial color={stripe} roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

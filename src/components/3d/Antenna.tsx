import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshStandardMaterial } from 'three';
import { ambientTime } from './utils/motion';

type Vec3 = [number, number, number];

interface AntennaProps {
  position: Vec3;
  height: number;
  /** Décale le clignotement de la balise d'une antenne à l'autre. */
  phase?: number;
}

/** Mât d'antenne avec panneaux relais et balise rouge clignotante. */
export function Antenna({ position, height, phase = 0 }: AntennaProps) {
  const beaconRef = useRef<MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    if (beaconRef.current) {
      beaconRef.current.emissiveIntensity = Math.sin(ambientTime(clock) * 3 + phase) > 0.4 ? 2.2 : 0.2;
    }
  });

  return (
    <group position={position}>
      <mesh position={[0, 0.02, 0]} castShadow>
        <boxGeometry args={[0.1, 0.04, 0.1]} />
        <meshStandardMaterial color="#5d6470" roughness={0.8} />
      </mesh>
      <mesh position={[0, height / 2, 0]} castShadow>
        <cylinderGeometry args={[0.012, 0.016, height, 6]} />
        <meshStandardMaterial color="#9aa3ae" roughness={0.5} />
      </mesh>
      {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle) => (
        <mesh
          key={angle}
          position={[Math.sin(angle) * 0.04, height * 0.78, Math.cos(angle) * 0.04]}
          rotation-y={angle}
          castShadow
        >
          <boxGeometry args={[0.05, 0.15, 0.022]} />
          <meshStandardMaterial color="#f1f2f4" roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[0, height + 0.02, 0]}>
        <sphereGeometry args={[0.022, 10, 8]} />
        <meshStandardMaterial ref={beaconRef} color="#ff4d4d" emissive="#ff2a2a" emissiveIntensity={1} />
      </mesh>
    </group>
  );
}

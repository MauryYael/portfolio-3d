import { Quaternion, Vector3 } from 'three';

type Vec3 = [number, number, number];

interface TubeProps {
  from: Vec3;
  to: Vec3;
  radius: number;
  /** Rayon côté arrivée, pour un tube conique. Par défaut : le même qu'au départ. */
  radiusEnd?: number;
  color: string;
  roughness?: number;
  segments?: number;
  castShadow?: boolean;
}

const UP = new Vector3(0, 1, 0);

/** Un tube tendu entre deux points : cadres, fourches, rambardes, poteaux inclinés. */
export function Tube({
  from,
  to,
  radius,
  radiusEnd = radius,
  color,
  roughness = 0.6,
  segments = 8,
  castShadow = true,
}: TubeProps) {
  // Valeurs dérivées des props : calculées pendant le rendu, sans state ni effet.
  const start = new Vector3(...from);
  const direction = new Vector3(...to).sub(start);
  const length = direction.length();
  const middle = start.addScaledVector(direction, 0.5);
  const quaternion = new Quaternion().setFromUnitVectors(UP, direction.normalize());

  return (
    <mesh position={middle} quaternion={quaternion} castShadow={castShadow}>
      <cylinderGeometry args={[radiusEnd, radius, length, segments]} />
      <meshStandardMaterial color={color} roughness={roughness} />
    </mesh>
  );
}

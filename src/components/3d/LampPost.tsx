type Vec3 = [number, number, number];

interface LampPostProps {
  position: Vec3;
  height?: number;
}

const IRON = '#5d6470';

/** Lampadaire : un mât fin sur son socle, coiffé d'un globe lumineux. */
export function LampPost({ position, height = 0.8 }: LampPostProps) {
  return (
    <group position={position}>
      <mesh position={[0, 0.02, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.038, 0.04, 8]} />
        <meshStandardMaterial color={IRON} roughness={0.6} />
      </mesh>
      <mesh position={[0, height / 2, 0]} castShadow>
        <cylinderGeometry args={[0.012, 0.018, height, 6]} />
        <meshStandardMaterial color={IRON} roughness={0.6} />
      </mesh>
      <mesh position={[0, height - 0.005, 0]}>
        <cylinderGeometry args={[0.026, 0.016, 0.02, 8]} />
        <meshStandardMaterial color={IRON} roughness={0.6} />
      </mesh>
      <mesh position={[0, height + 0.045, 0]}>
        <sphereGeometry args={[0.05, 10, 8]} />
        <meshStandardMaterial color="#fff1c2" emissive="#ffd257" emissiveIntensity={1.1} />
      </mesh>
    </group>
  );
}

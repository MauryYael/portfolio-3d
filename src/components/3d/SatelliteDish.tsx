type Vec3 = [number, number, number];

interface SatelliteDishProps {
  position: Vec3;
  rotation: number;
  scale?: number;
}

/** Parabole blanche inclinée vers le ciel, sur son pied. */
export function SatelliteDish({ position, rotation, scale = 1 }: SatelliteDishProps) {
  return (
    <group position={position} rotation-y={rotation} scale={scale}>
      <mesh position={[0, 0.03, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.09, 0.06, 10]} />
        <meshStandardMaterial color="#5d6470" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.022, 0.16, 8]} />
        <meshStandardMaterial color="#9aa3ae" roughness={0.5} />
      </mesh>
      {/* La coupelle, tournée vers l'avant et le ciel */}
      <group position={[0, 0.22, 0]} rotation-x={-0.75}>
        <mesh castShadow>
          <sphereGeometry args={[0.22, 20, 8, 0, Math.PI * 2, 0, 0.95]} />
          <meshStandardMaterial color="#f4f5f7" roughness={0.6} side={2} />
        </mesh>
        <mesh position={[0, 0.07, 0]} rotation-x={Math.PI}>
          <coneGeometry args={[0.012, 0.16, 6]} />
          <meshStandardMaterial color="#9aa3ae" />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <boxGeometry args={[0.04, 0.03, 0.04]} />
          <meshStandardMaterial color="#5d6470" />
        </mesh>
      </group>
    </group>
  );
}

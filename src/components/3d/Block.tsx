type Vec3 = [number, number, number];

interface BlockProps {
  size: Vec3;
  position: Vec3;
  color: string;
}

export function Block({ size, position, color }: BlockProps) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
  );
}

import { DoubleSide } from 'three';

type Vec3 = [number, number, number];

interface ParasolProps {
  position: Vec3;
  colors?: [string, string];
  table?: boolean;
  tilt?: number;
}

const BLUE = '#0270e1';
const WHITE = '#fbf8f1';
const PANELS = 8;

export function Parasol({ position, colors = [BLUE, WHITE], table = true, tilt = 0 }: ParasolProps) {
  return (
    <group position={position} rotation-z={tilt}>
      {table && (
        <>
          <mesh position={[0, 0.02, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.11, 0.04, 12]} />
            <meshStandardMaterial color="#5d6470" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.17, 0.17, 0.025, 20]} />
            <meshStandardMaterial color="#f1ede4" roughness={0.7} />
          </mesh>
        </>
      )}
      <mesh position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.012, 0.012, 0.6, 6]} />
        <meshStandardMaterial color="#9aa3ae" roughness={0.5} />
      </mesh>
      {Array.from({ length: PANELS }, (_, index) => (
        <mesh key={index} position={[0, 0.56, 0]} castShadow>
          <coneGeometry args={[0.34, 0.16, 1, 1, true, (index / PANELS) * Math.PI * 2, (Math.PI * 2) / PANELS]} />
          <meshStandardMaterial color={colors[index % 2]} roughness={0.85} side={DoubleSide} flatShading />
        </mesh>
      ))}
      <mesh position={[0, 0.655, 0]}>
        <sphereGeometry args={[0.02, 8, 6]} />
        <meshStandardMaterial color={colors[0]} />
      </mesh>
    </group>
  );
}

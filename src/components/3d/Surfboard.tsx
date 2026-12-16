import { ExtrudeGeometry, Shape } from 'three';

type Vec3 = [number, number, number];

interface SurfboardProps {
  position: Vec3;
  rotation?: number;
  lean?: number;
  roll?: number;
  flat?: boolean;
  length?: number;
  color?: string;
  stripe?: string;
}

const THICKNESS = 0.03;

function createBoardGeometry() {
  const outline = new Shape();
  outline.moveTo(0, 0.5);
  outline.bezierCurveTo(0.09, 0.42, 0.15, 0.2, 0.15, 0);
  outline.bezierCurveTo(0.15, -0.25, 0.11, -0.43, 0.05, -0.5);
  outline.lineTo(-0.05, -0.5);
  outline.bezierCurveTo(-0.11, -0.43, -0.15, -0.25, -0.15, 0);
  outline.bezierCurveTo(-0.15, 0.2, -0.09, 0.42, 0, 0.5);
  const geometry = new ExtrudeGeometry(outline, {
    depth: THICKNESS,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 1,
    curveSegments: 7,
  });
  geometry.translate(0, 0, -THICKNESS / 2);
  return geometry;
}

const BOARD_GEOMETRY = createBoardGeometry();

export function Surfboard({
  position,
  rotation = 0,
  lean = 0.18,
  roll = 0,
  flat = false,
  length = 0.9,
  color = '#fdf8ee',
  stripe = '#12a594',
}: SurfboardProps) {
  return (
    <group position={position} rotation-y={rotation}>
      <group rotation-x={flat ? -Math.PI / 2 : -lean} rotation-z={roll}>
        <group position={[0, flat ? 0 : length / 2, flat ? 0.03 : 0]} scale={[length, length, 1]}>
          <mesh geometry={BOARD_GEOMETRY} castShadow receiveShadow>
            <meshStandardMaterial color={color} roughness={0.55} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.028, 0.93, THICKNESS + 0.018]} />
            <meshStandardMaterial color={stripe} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.27, 0]}>
            <boxGeometry args={[0.235, 0.05, THICKNESS + 0.017]} />
            <meshStandardMaterial color={stripe} roughness={0.55} />
          </mesh>
          {[-0.07, 0, 0.07].map((x) => (
            <mesh
              key={x}
              position={[x, x === 0 ? -0.43 : -0.38, -0.04]}
              rotation-x={-2.1}
              scale={[0.22, 1, 1]}
              castShadow
            >
              <coneGeometry args={[0.035, 0.07, 3]} />
              <meshStandardMaterial color={stripe} roughness={0.6} flatShading />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}

type Vec3 = [number, number, number];

interface AwningProps {
  position: Vec3;
  rotation: number;
}

const BLUE = '#0270e1';
const WHITE = '#fbf8f1';
const STRIPES = 9;
const WIDTH = 1.08;
const DEPTH = 0.42;
const STRIPE_WIDTH = WIDTH / STRIPES;

/** Auvent rayé bleu et blanc devant la façade du QG (maquette). Pente vers +z. */
export function Awning({ position, rotation }: AwningProps) {
  return (
    <group position={position} rotation-y={rotation}>
      {/* La toile inclinée, bande par bande */}
      <group position={[0, 0.5, 0]} rotation-x={0.34}>
        {Array.from({ length: STRIPES }, (_, index) => (
          <mesh key={index} position={[(index - (STRIPES - 1) / 2) * STRIPE_WIDTH, 0, 0]} castShadow>
            <boxGeometry args={[STRIPE_WIDTH, 0.02, DEPTH]} />
            <meshStandardMaterial color={index % 2 === 0 ? BLUE : WHITE} roughness={0.85} />
          </mesh>
        ))}
        {/* Le lambrequin, en bas de la toile */}
        {Array.from({ length: STRIPES }, (_, index) => (
          <mesh key={index} position={[(index - (STRIPES - 1) / 2) * STRIPE_WIDTH, -0.04, DEPTH / 2]}>
            <boxGeometry args={[STRIPE_WIDTH, 0.08, 0.015]} />
            <meshStandardMaterial color={index % 2 === 0 ? WHITE : BLUE} roughness={0.85} />
          </mesh>
        ))}
      </group>
      {/* Deux poteaux fins à l'avant */}
      {[-WIDTH / 2 + 0.04, WIDTH / 2 - 0.04].map((x) => (
        <mesh key={x} position={[x, 0.21, DEPTH / 2 - 0.03]} castShadow>
          <cylinderGeometry args={[0.012, 0.012, 0.42, 6]} />
          <meshStandardMaterial color="#5d6470" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

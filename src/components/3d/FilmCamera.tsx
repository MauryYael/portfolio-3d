import { Block } from './Block';
import { Tube } from './Tube';

type Vec3 = [number, number, number];

interface FilmCameraProps {
  position: Vec3;
  /** L'objectif vise vers +z quand la rotation vaut 0. */
  rotation: number;
}

const BODY = '#2c2f34';
const STEEL = '#8d97ab';
const HEAD = 0.3;
/** Les trois pieds du trépied : angle autour de l'axe. */
const LEG_ANGLES = [0.5, 2.6, 4.7];

/** Caméra sur trépied, tournée vers la mer : le clin d'œil au montage vidéo. */
export function FilmCamera({ position, rotation }: FilmCameraProps) {
  return (
    <group position={position} rotation-y={rotation}>
      {LEG_ANGLES.map((angle) => (
        <Tube
          key={angle}
          from={[Math.sin(angle) * 0.11, 0, Math.cos(angle) * 0.11]}
          to={[0, HEAD - 0.02, 0]}
          radius={0.008}
          color={STEEL}
          segments={5}
        />
      ))}
      {/* Rotule, boîtier, objectif et pare-soleil */}
      <Block size={[0.045, 0.025, 0.045]} position={[0, HEAD - 0.005, 0]} color={STEEL} />
      <Block size={[0.075, 0.075, 0.13]} position={[0, HEAD + 0.045, 0]} color={BODY} />
      <mesh position={[0, HEAD + 0.045, 0.09]} rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.028, 0.024, 0.06, 12]} />
        <meshStandardMaterial color="#3b4252" roughness={0.5} />
      </mesh>
      <mesh position={[0, HEAD + 0.045, 0.122]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.021, 0.021, 0.004, 12]} />
        <meshStandardMaterial color="#7cc0e8" emissive="#3d8fc4" emissiveIntensity={0.4} roughness={0.15} />
      </mesh>
      {/* Poignée, viseur et voyant d'enregistrement */}
      <Block size={[0.014, 0.02, 0.08]} position={[0, HEAD + 0.1, -0.005]} color={BODY} />
      <Block size={[0.014, 0.018, 0.014]} position={[0, HEAD + 0.088, 0.028]} color={BODY} />
      <Block size={[0.014, 0.018, 0.014]} position={[0, HEAD + 0.088, -0.038]} color={BODY} />
      <Block size={[0.03, 0.035, 0.04]} position={[-0.05, HEAD + 0.055, -0.04]} color="#3b4252" />
      <mesh position={[0.039, HEAD + 0.065, 0.04]}>
        <sphereGeometry args={[0.008, 8, 6]} />
        <meshStandardMaterial color="#ff5a4d" emissive="#ff2a1a" emissiveIntensity={2} />
      </mesh>
    </group>
  );
}

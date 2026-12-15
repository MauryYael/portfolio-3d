import { Tube } from './Tube';

type Vec3 = [number, number, number];

interface MotorcycleProps {
  position: Vec3;
  rotation: number;
  scale?: number;
}

interface PartProps {
  size: Vec3;
  position: Vec3;
  color: string;
  /** Inclinaison dans le plan de la moto (autour de l'axe des roues). */
  tilt?: number;
  roughness?: number;
  emissive?: string;
}

const GREEN = '#74c41f';
const GREEN_DARK = '#58a012';
const BLACK = '#1f2125';
const DARK = '#34373d';
const ENGINE = '#4a4e55';
const GREY = '#7d838c';
const STEEL = '#b9bec6';

const WHEEL_Y = 0.16;
const FRONT_X = 0.33;
const REAR_X = -0.31;
/** Les deux côtés de la moto, de part et d'autre du plan des roues. */
const SIDES = [-1, 1];

/** Une pièce en pavé, éventuellement inclinée. */
function Part({ size, position, color, tilt = 0, roughness = 0.6, emissive }: PartProps) {
  return (
    <mesh position={position} rotation-z={tilt} castShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={color}
        roughness={roughness}
        emissive={emissive ?? '#000000'}
        emissiveIntensity={emissive ? 0.9 : 0}
      />
    </mesh>
  );
}

/** Une roue : pneu, jante noire à liseré vert, disques de frein et moyeu. */
function Wheel({ x, discs }: { x: number; discs: number[] }) {
  return (
    <group position={[x, WHEEL_Y, 0]}>
      <mesh castShadow>
        <torusGeometry args={[0.115, 0.045, 8, 20]} />
        <meshStandardMaterial color={BLACK} roughness={0.95} flatShading />
      </mesh>
      <mesh rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.082, 0.082, 0.05, 14]} />
        <meshStandardMaterial color={DARK} roughness={0.6} />
      </mesh>
      {SIDES.map((side) => (
        <mesh key={side} position={[0, 0, side * 0.027]}>
          <torusGeometry args={[0.079, 0.006, 4, 20]} />
          <meshStandardMaterial color={GREEN} roughness={0.5} />
        </mesh>
      ))}
      {discs.map((z) => (
        <mesh key={z} position={[0, 0, z]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.058, 0.058, 0.006, 14]} />
          <meshStandardMaterial color={STEEL} roughness={0.35} />
        </mesh>
      ))}
      <mesh rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.02, 0.02, 0.095, 8]} />
        <meshStandardMaterial color={GREY} roughness={0.5} />
      </mesh>
    </group>
  );
}

/**
 * Roadster vert façon Kawasaki Z650, en formes simples (maquette).
 * L'avant pointe vers +x ; la moto repose sur sa béquille, du côté -z.
 */
export function Motorcycle({ position, rotation, scale = 1 }: MotorcycleProps) {
  return (
    <group position={position} rotation-y={rotation} scale={scale}>
      <group rotation-x={-0.09}>
        <Wheel x={FRONT_X} discs={[-0.034, 0.034]} />
        <Wheel x={REAR_X} discs={[0.034]} />

        {/* Garde-boue avant et lèche-roue arrière : des arcs élargis au-dessus des pneus */}
        <mesh position={[FRONT_X, WHEEL_Y, 0]} rotation-z={0.4} scale={[1, 1, 3]} castShadow>
          <torusGeometry args={[0.172, 0.014, 5, 10, 1.9]} />
          <meshStandardMaterial color={GREEN} roughness={0.5} flatShading />
        </mesh>
        <mesh position={[REAR_X, WHEEL_Y, 0]} rotation-z={0.75} scale={[1, 1, 3]} castShadow>
          <torusGeometry args={[0.172, 0.012, 5, 8, 1.2]} />
          <meshStandardMaterial color={BLACK} roughness={0.8} flatShading />
        </mesh>

        {SIDES.map((side) => (
          <group key={side}>
            {/* Fourche : tube plongeur clair, fourreau sombre en bas */}
            <Tube
              from={[FRONT_X, WHEEL_Y, side * 0.05]}
              to={[0.21, 0.5, side * 0.05]}
              radius={0.012}
              color={STEEL}
              roughness={0.35}
            />
            <Tube from={[FRONT_X, WHEEL_Y, side * 0.05]} to={[0.277, 0.31, side * 0.05]} radius={0.019} color={DARK} />
            {/* Cadre treillis vert */}
            <Tube from={[0.2, 0.47, side * 0.05]} to={[-0.06, 0.31, side * 0.055]} radius={0.012} color={GREEN} />
            <Tube from={[0.18, 0.42, side * 0.05]} to={[-0.05, 0.2, side * 0.055]} radius={0.012} color={GREEN} />
            <Tube from={[0.07, 0.39, side * 0.052]} to={[0.04, 0.3, side * 0.054]} radius={0.01} color={GREEN} />
            <Tube from={[-0.06, 0.32, side * 0.055]} to={[-0.05, 0.19, side * 0.055]} radius={0.014} color={GREY} />
            {/* Boucle arrière, sous la selle */}
            <Tube from={[-0.06, 0.34, side * 0.045]} to={[-0.31, 0.44, side * 0.035]} radius={0.01} color={BLACK} />
            {/* Bras oscillant */}
            <Tube
              from={[-0.05, 0.2, side * 0.058]}
              to={[REAR_X, WHEEL_Y, side * 0.058]}
              radius={0.016}
              radiusEnd={0.012}
              color={GREY}
            />
            {/* Repose-pieds */}
            <Tube from={[-0.045, 0.2, side * 0.06]} to={[-0.045, 0.2, side * 0.105]} radius={0.008} color={GREY} />
            {/* Écopes vertes de chaque côté du radiateur */}
            <Part size={[0.13, 0.085, 0.012]} position={[0.165, 0.385, side * 0.074]} tilt={-0.55} color={GREEN} />
            {/* Carters du moteur */}
            <mesh position={[0, 0.215, side * 0.066]} rotation-x={Math.PI / 2} castShadow>
              <cylinderGeometry args={[0.048, 0.048, 0.02, 12]} />
              <meshStandardMaterial color={GREY} roughness={0.5} />
            </mesh>
            {/* Guidon : pontets, poignées, rétroviseurs */}
            <Tube from={[0.205, 0.5, side * 0.035]} to={[0.185, 0.552, side * 0.035]} radius={0.008} color={BLACK} />
            <Tube
              from={[0.18, 0.552, side * 0.115]}
              to={[0.18, 0.552, side * 0.175]}
              radius={0.014}
              color={BLACK}
              roughness={0.95}
            />
            <Tube from={[0.185, 0.552, side * 0.1]} to={[0.2, 0.63, side * 0.14]} radius={0.005} color={BLACK} />
            <Part size={[0.012, 0.028, 0.045]} position={[0.203, 0.642, side * 0.146]} color={BLACK} />
            {/* Clignotants */}
            <mesh position={[0.25, 0.455, side * 0.078]}>
              <sphereGeometry args={[0.012, 8, 6]} />
              <meshStandardMaterial color="#f08a1c" emissive="#f08a1c" emissiveIntensity={0.4} />
            </mesh>
            <mesh position={[-0.345, 0.445, side * 0.06]}>
              <sphereGeometry args={[0.011, 8, 6]} />
              <meshStandardMaterial color="#f08a1c" emissive="#f08a1c" emissiveIntensity={0.4} />
            </mesh>
          </group>
        ))}

        {/* Moteur : bloc, cylindres inclinés, radiateur, sabot */}
        <Part size={[0.2, 0.12, 0.12]} position={[0.05, 0.215, 0]} color={DARK} />
        <Part size={[0.1, 0.13, 0.112]} position={[0.1, 0.315, 0]} tilt={-0.3} color={ENGINE} />
        <Part size={[0.018, 0.12, 0.13]} position={[0.19, 0.31, 0]} tilt={-0.3} color={BLACK} />
        <Part size={[0.2, 0.035, 0.1]} position={[0.07, 0.132, 0]} tilt={0.08} color={BLACK} />

        {/* Échappement sous le moteur, sortie à droite */}
        <Tube from={[0.14, 0.27, 0.035]} to={[0.1, 0.125, 0.045]} radius={0.012} color={STEEL} roughness={0.35} />
        <Part size={[0.19, 0.055, 0.065]} position={[-0.07, 0.115, 0.04]} color="#2c2f34" />
        <Tube
          from={[-0.15, 0.125, 0.066]}
          to={[-0.25, 0.142, 0.072]}
          radius={0.027}
          radiusEnd={0.03}
          color={STEEL}
          roughness={0.3}
          segments={10}
        />

        {/* Réservoir : un galet facetté posé sur sa base */}
        <Part size={[0.2, 0.05, 0.118]} position={[0.04, 0.415, 0]} color={GREEN_DARK} />
        <mesh position={[0.06, 0.458, 0]} rotation-z={0.1} scale={[0.15, 0.07, 0.082]} castShadow>
          <icosahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color={GREEN} roughness={0.45} flatShading />
        </mesh>

        {/* Selle en deux étages et coque arrière */}
        <Part size={[0.2, 0.035, 0.115]} position={[-0.13, 0.44, 0]} tilt={0.06} color={BLACK} roughness={0.9} />
        <Part size={[0.19, 0.04, 0.1]} position={[-0.265, 0.452, 0]} tilt={0.3} color={GREEN} />
        <Part size={[0.13, 0.03, 0.085]} position={[-0.275, 0.484, 0]} tilt={0.3} color={BLACK} roughness={0.9} />
        <Part size={[0.018, 0.022, 0.06]} position={[-0.362, 0.49, 0]} tilt={0.3} color="#e2362c" emissive="#e2362c" />

        {/* Support de plaque */}
        <Tube from={[-0.33, 0.44, 0]} to={[-0.41, 0.36, 0]} radius={0.008} color={BLACK} />
        <Part size={[0.006, 0.05, 0.075]} position={[-0.415, 0.345, 0]} tilt={-0.3} color="#f3f1ea" />

        {/* Amortisseur arrière */}
        <Tube from={[-0.07, 0.33, 0]} to={[-0.14, 0.2, 0]} radius={0.014} color="#e8c53a" />

        {/* Té de fourche, guidon, compteur et optique */}
        <Part size={[0.05, 0.02, 0.14]} position={[0.21, 0.5, 0]} color={BLACK} />
        <Tube from={[0.18, 0.552, -0.12]} to={[0.18, 0.552, 0.12]} radius={0.009} color={BLACK} />
        <Part size={[0.015, 0.05, 0.085]} position={[0.26, 0.535, 0]} tilt={0.55} color={BLACK} />
        <Part size={[0.085, 0.085, 0.1]} position={[0.275, 0.47, 0]} tilt={-0.3} color={GREEN} />
        <Part size={[0.012, 0.04, 0.075]} position={[0.318, 0.458, 0]} tilt={-0.3} color="#fff6d8" emissive="#ffe7a0" />

        {/* Béquille latérale */}
        <Tube from={[0, 0.16, -0.05]} to={[-0.04, 0.005, -0.125]} radius={0.007} color={GREY} />
      </group>
    </group>
  );
}

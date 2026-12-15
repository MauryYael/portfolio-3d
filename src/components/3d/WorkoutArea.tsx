import { Block } from './Block';
import { Tube } from './Tube';

type Vec3 = [number, number, number];

interface WorkoutAreaProps {
  position: Vec3;
  rotation: number;
}

const IRON = '#5d6470';
const DARK_IRON = '#3a4150';
const STEEL = '#cfd4db';
const PAD = '#2e3d55';
const TEAL = '#12a594';
const CREAM = '#f4f1e8';
const RUBBER = '#cc7352';
const CURB = '#efe6d2';

/** Le dessus du sol de sport : tout le matériel est posé à cette hauteur. */
const FLOOR = 0.04;

// La barre de traction : ses deux poteaux (x), sa profondeur (z) et sa hauteur.
const PULL_POSTS = [-0.54, -0.1];
const PULL_Z = -0.28;
const PULL_HEIGHT = 0.56;

// Le banc de développé couché : son axe (x), la hauteur de la barre et sa profondeur (z).
const BENCH_X = 0.3;
const BAR_HEIGHT = 0.285;
const BAR_Z = -0.085;

// Le râtelier d'haltères : son milieu (x, z) et la hauteur de ses deux étagères.
const RACK: [number, number] = [-0.36, 0.22];
const SHELVES = [FLOOR + 0.05, FLOOR + 0.125];
const RACK_SPOTS = [-0.12, 0, 0.12];
const RACK_COLORS = [
  [DARK_IRON, DARK_IRON, DARK_IRON],
  [TEAL, CREAM, TEAL],
];

interface DumbbellProps {
  /** Le milieu de la poignée. */
  position: Vec3;
  /** Tourne l'haltère à plat. À zéro, sa poignée suit l'axe x. */
  rotation?: number;
  size?: number;
  color: string;
}

/** Un haltère court : une poignée et deux têtes. Posé au sol, son milieu est à la hauteur du rayon d'une tête. */
function Dumbbell({ position, rotation = 0, size = 1, color }: DumbbellProps) {
  const half = 0.046 * size;
  const head = 0.026 * size;
  return (
    <group position={position} rotation-y={rotation}>
      <Tube from={[-half, 0, 0]} to={[half, 0, 0]} radius={0.007} color={STEEL} segments={6} />
      {[-1, 1].map((side) => (
        <Tube
          key={side}
          from={[side * (half - head), 0, 0]}
          to={[side * half, 0, 0]}
          radius={head}
          color={color}
          roughness={0.75}
        />
      ))}
    </group>
  );
}

/** Petite aire de musculation en plein air : banc et sa barre, râtelier d'haltères, barre de traction. */
export function WorkoutArea({ position, rotation }: WorkoutAreaProps) {
  return (
    <group position={position} rotation-y={rotation}>
      {/* Le sol de sport, sa bordure claire (épaisse : elle rattrape la pente) et son liseré blanc */}
      <Block size={[1.38, 0.14, 1.02]} position={[0, -0.04, 0]} color={CURB} />
      <Block size={[1.28, 0.04, 0.92]} position={[0, FLOOR - 0.02, 0]} color={RUBBER} />
      {[-0.4, 0.4].map((z) => (
        <Block key={z} size={[1.12, 0.012, 0.014]} position={[0, FLOOR, z]} color={CREAM} />
      ))}
      {[-0.56, 0.56].map((x) => (
        <Block key={x} size={[0.014, 0.012, 0.814]} position={[x, FLOOR, 0]} color={CREAM} />
      ))}

      {/* La barre de traction : deux poteaux sur leur platine, la barre et ses deux prises */}
      {PULL_POSTS.map((x) => (
        <group key={x}>
          <Block size={[0.075, 0.012, 0.075]} position={[x, FLOOR + 0.006, PULL_Z]} color={DARK_IRON} />
          <Tube from={[x, FLOOR, PULL_Z]} to={[x, PULL_HEIGHT + 0.025, PULL_Z]} radius={0.016} color={IRON} />
        </group>
      ))}
      <Tube
        from={[PULL_POSTS[0] - 0.05, PULL_HEIGHT, PULL_Z]}
        to={[PULL_POSTS[1] + 0.05, PULL_HEIGHT, PULL_Z]}
        radius={0.009}
        color={STEEL}
      />
      {[-0.43, -0.21].map((x) => (
        <Tube
          key={x}
          from={[x - 0.035, PULL_HEIGHT, PULL_Z]}
          to={[x + 0.035, PULL_HEIGHT, PULL_Z]}
          radius={0.0125}
          color={TEAL}
          roughness={0.8}
        />
      ))}

      {/* Le banc : assise rembourrée, longeron, deux pieds */}
      <Block size={[0.09, 0.028, 0.32]} position={[BENCH_X, 0.118, 0.06]} color={PAD} />
      <Block size={[0.03, 0.02, 0.3]} position={[BENCH_X, 0.094, 0.06]} color={IRON} />
      {[-0.07, 0.19].map((z) => (
        <group key={z}>
          <Block size={[0.022, 0.085, 0.022]} position={[BENCH_X, FLOOR + 0.0425, z]} color={IRON} />
          <Block size={[0.13, 0.014, 0.03]} position={[BENCH_X, FLOOR + 0.007, z]} color={DARK_IRON} />
        </group>
      ))}

      {/* Ses deux montants, et la barre chargée posée dessus */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <Block size={[0.02, 0.27, 0.02]} position={[BENCH_X + side * 0.115, FLOOR + 0.135, -0.1]} color={IRON} />
          <Block
            size={[0.02, 0.012, 0.04]}
            position={[BENCH_X + side * 0.115, BAR_HEIGHT - 0.014, -0.085]}
            color={DARK_IRON}
          />
          <Tube
            from={[BENCH_X + side * 0.185, BAR_HEIGHT, BAR_Z]}
            to={[BENCH_X + side * 0.207, BAR_HEIGHT, BAR_Z]}
            radius={0.058}
            color={TEAL}
            roughness={0.75}
            segments={12}
          />
          <Tube
            from={[BENCH_X + side * 0.209, BAR_HEIGHT, BAR_Z]}
            to={[BENCH_X + side * 0.224, BAR_HEIGHT, BAR_Z]}
            radius={0.042}
            color={DARK_IRON}
            roughness={0.75}
            segments={12}
          />
        </group>
      ))}
      <Tube
        from={[BENCH_X - 0.27, BAR_HEIGHT, BAR_Z]}
        to={[BENCH_X + 0.27, BAR_HEIGHT, BAR_Z]}
        radius={0.0065}
        color={STEEL}
        segments={6}
      />

      {/* Le râtelier : deux flasques, deux étagères, trois haltères sur chacune */}
      {[-1, 1].map((side) => (
        <Block
          key={side}
          size={[0.016, 0.17, 0.07]}
          position={[RACK[0] + side * 0.195, FLOOR + 0.085, RACK[1]]}
          color={IRON}
        />
      ))}
      {SHELVES.map((y, shelf) => (
        <group key={y}>
          <Block size={[0.38, 0.012, 0.07]} position={[RACK[0], y, RACK[1]]} color={DARK_IRON} />
          {RACK_SPOTS.map((x, spot) => {
            const size = shelf === 0 ? 1.05 : 0.85;
            return (
              <Dumbbell
                key={x}
                position={[RACK[0] + x, y + 0.006 + 0.026 * size, RACK[1]]}
                rotation={Math.PI / 2}
                size={size}
                color={RACK_COLORS[shelf][spot]}
              />
            );
          })}
        </group>
      ))}

      {/* Au sol : un tapis, une kettlebell, deux haltères laissés près du banc, une gourde */}
      <Block size={[0.17, 0.01, 0.36]} position={[0.02, FLOOR + 0.005, 0.1]} color="#58b8ab" />
      <mesh position={[0.02, FLOOR + 0.046, 0.2]} castShadow>
        <sphereGeometry args={[0.036, 10, 8]} />
        <meshStandardMaterial color={DARK_IRON} roughness={0.75} />
      </mesh>
      {[-1, 1].map((side) => (
        <Block
          key={side}
          size={[0.01, 0.03, 0.012]}
          position={[0.02 + side * 0.02, FLOOR + 0.09, 0.2]}
          color={DARK_IRON}
        />
      ))}
      <Block size={[0.05, 0.011, 0.012]} position={[0.02, FLOOR + 0.108, 0.2]} color={DARK_IRON} />
      <Dumbbell position={[0.5, FLOOR + 0.026, 0.2]} rotation={0.5} color={DARK_IRON} />
      <Dumbbell position={[0.52, FLOOR + 0.026, 0.33]} rotation={2.0} color={DARK_IRON} />
      <Tube from={[0.44, FLOOR, 0.0]} to={[0.44, FLOOR + 0.046, 0.0]} radius={0.011} color={CREAM} />
      <Tube from={[0.44, FLOOR + 0.046, 0.0]} to={[0.44, FLOOR + 0.058, 0.0]} radius={0.007} color={TEAL} />
    </group>
  );
}

import { Block } from './Block';
import { Model } from './Model';

type Vec3 = [number, number, number];

interface DigSiteProps {
  position: Vec3;
  rotation: number;
}

const NATURE = '/models/nature';
const SURVIVAL = '/models/survival';
const WOOD = '#c2946a';
const DARK_WOOD = '#8a6243';

// Enclos : demi-largeur (x) et demi-profondeur (z).
const HALF_WIDTH = 0.72;
const HALF_DEPTH = 0.54;
/** L'entrée : la clôture s'interrompt à l'avant, entre ces deux abscisses. */
const GATE: [number, number] = [0.12, HALF_WIDTH];
const RAIL_HEIGHTS = [0.08, 0.16];

// Poteaux de la clôture : [x, z].
const POSTS: [number, number][] = [
  [-HALF_WIDTH, -HALF_DEPTH],
  [-0.24, -HALF_DEPTH],
  [0.24, -HALF_DEPTH],
  [HALF_WIDTH, -HALF_DEPTH],
  [HALF_WIDTH, 0],
  [HALF_WIDTH, HALF_DEPTH],
  [GATE[0], HALF_DEPTH],
  [-0.3, HALF_DEPTH],
  [-HALF_WIDTH, HALF_DEPTH],
  [-HALF_WIDTH, 0],
];

/** Chantier de fouilles clos par une barrière : le projet client « archéologie ». */
export function DigSite({ position, rotation }: DigSiteProps) {
  return (
    <group position={position} rotation-y={rotation}>
      {/* La fosse, son rebord et son carroyage de ficelle */}
      <Block size={[1.12, 0.05, 0.82]} position={[0, 0.02, 0]} color="#9a744f" />
      <Block size={[0.86, 0.05, 0.56]} position={[0, 0.03, 0]} color="#6e5038" />
      {[-0.14, 0.14].map((x) => (
        <mesh key={x} position={[x, 0.062, 0]}>
          <boxGeometry args={[0.012, 0.012, 0.56]} />
          <meshStandardMaterial color="#fff6e0" />
        </mesh>
      ))}
      <mesh position={[0, 0.062, 0]}>
        <boxGeometry args={[0.86, 0.012, 0.012]} />
        <meshStandardMaterial color="#fff6e0" />
      </mesh>

      {/* Les découvertes */}
      <Model url={`${NATURE}/statue_columnDamaged.glb`} position={[-0.28, 0.05, -0.1]} height={0.32} />
      <Model url={`${NATURE}/statue_head.glb`} position={[0.22, 0.05, 0.08]} rotation={0.6} height={0.18} />
      <Model url={`${NATURE}/rock_smallA.glb`} position={[0.05, 0.05, -0.15]} height={0.06} />

      {/* Le matériel : pelle et pioche contre la barrière, caisse, seau */}
      <Model url={`${SURVIVAL}/tool-shovel.glb`} position={[0.58, 0, -0.4]} rotation={0.6} height={0.3} />
      <Model url={`${SURVIVAL}/tool-pickaxe.glb`} position={[0.42, 0, -0.44]} rotation={-0.4} height={0.26} />
      <Model url={`${SURVIVAL}/box.glb`} position={[0.52, 0, 0.3]} rotation={0.3} height={0.14} />
      <Model url={`${SURVIVAL}/bucket.glb`} position={[-0.52, 0.05, 0.3]} height={0.1} />

      {/* Barrière : poteaux et deux lisses, ouverte à l'entrée */}
      {POSTS.map(([x, z]) => (
        <Block key={`${x}-${z}`} size={[0.045, 0.24, 0.045]} position={[x, 0.11, z]} color={DARK_WOOD} />
      ))}
      {RAIL_HEIGHTS.map((y) => (
        <group key={y}>
          <Block size={[HALF_WIDTH * 2, 0.028, 0.02]} position={[0, y, -HALF_DEPTH]} color={WOOD} />
          <Block
            size={[HALF_WIDTH + GATE[0], 0.028, 0.02]}
            position={[(GATE[0] - HALF_WIDTH) / 2, y, HALF_DEPTH]}
            color={WOOD}
          />
          {[-HALF_WIDTH, HALF_WIDTH].map((x) => (
            <Block key={x} size={[0.02, 0.028, HALF_DEPTH * 2]} position={[x, y, 0]} color={WOOD} />
          ))}
        </group>
      ))}
    </group>
  );
}

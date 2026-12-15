import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, Vector3 } from 'three';
import { ambientTime } from './utils/motion';
import { waveHeight } from './utils/waves';
import { Block } from './Block';
import { LampPost } from './LampPost';
import { Model } from './Model';
import { preloadModels } from './modelCache';
import { Tube } from './Tube';

type Vec3 = [number, number, number];

interface JettyProps {
  /** Point de départ sur le sable. La hauteur est celle de l'eau (0) : le tablier reste horizontal. */
  position: Vec3;
  /** Orientation : le ponton avance vers +z. */
  rotation: number;
}

const LENGTH = 2;
const DECK = 0.17;
const PLANK = 0.11;
const PLANK_COUNT = Math.round(LENGTH / PLANK);
/** Les dernières planches sont plus larges : elles forment la tête du ponton. */
const HEAD_PLANKS = 5;
const HEAD_START = LENGTH - HEAD_PLANKS * PLANK;
const WOODS = ['#b98a5e', '#a97c52', '#c2946a'];
const DARK_WOOD = '#7d573b';
const ROPE = '#d9c9a3';
/** Hauteur de la barque au repos, et longueur du dernier brin d'amarre, qui la suit. */
const BOAT_REST = -0.03;
const ROPE_END: Vec3 = [0.14, 0.005, -0.1];
const ROPE_REACH = Math.hypot(ROPE_END[0], ROPE_END[2]);
const boatPlace = new Vector3();

const BUCKET = '/models/survival/bucket.glb';
const BARREL = '/models/survival/barrel.glb';
const BOAT = '/models/water/boat-row-small.glb';
preloadModels(BUCKET, BARREL, BOAT);

// Pieux : [x, z]. Deux rangées le long de l'allée, puis les quatre coins de la tête.
const POSTS: [number, number][] = [
  [-0.27, 0.4],
  [0.27, 0.4],
  [-0.27, 0.95],
  [0.27, 0.95],
  [-0.52, HEAD_START + 0.03],
  [0.52, HEAD_START + 0.03],
  [-0.52, LENGTH - 0.04],
  [0.52, LENGTH - 0.04],
];

/** Ponton de bois qui part de la plage, avec la barque amarrée à sa tête (maquette). */
export function Jetty({ position, rotation }: JettyProps) {
  const boatRef = useRef<Group>(null);
  const ropeRef = useRef<Group>(null);

  // La barque suit la houle qui passe sous elle, et le dernier brin de l'amarre se lève ou s'abaisse avec elle.
  // Mutations via les refs, hors du rendu (ch. 7).
  useFrame(({ clock }) => {
    const boat = boatRef.current;
    if (!boat) return;
    const t = ambientTime(clock);
    boat.getWorldPosition(boatPlace);
    boat.position.y = BOAT_REST + waveHeight(boatPlace.x, boatPlace.z, t);
    boat.rotation.z = Math.sin(t * 0.9) * 0.05;
    boat.rotation.x = Math.sin(t * 0.7 + 1) * 0.03;
    if (ropeRef.current) ropeRef.current.rotation.z = Math.atan2(boat.position.y - BOAT_REST, ROPE_REACH);
  });

  return (
    <group position={position} rotation-y={rotation}>
      {/* Tablier : une planche après l'autre, trois teintes de bois */}
      {Array.from({ length: PLANK_COUNT }, (_, index) => {
        const isHead = index >= PLANK_COUNT - HEAD_PLANKS;
        return (
          <Block
            key={index}
            size={[isHead ? 1.02 : 0.5 + (index % 2) * 0.02, 0.026, PLANK - 0.014]}
            position={[0, DECK, PLANK / 2 + index * PLANK]}
            color={WOODS[index % WOODS.length]}
          />
        );
      })}

      {/* Longerons sous les planches */}
      {[-0.19, 0.19].map((x) => (
        <Block key={x} size={[0.045, 0.05, LENGTH]} position={[x, DECK - 0.038, LENGTH / 2]} color={DARK_WOOD} />
      ))}
      {[HEAD_START + 0.03, LENGTH - 0.04].map((z) => (
        <Block key={z} size={[1.02, 0.05, 0.045]} position={[0, DECK - 0.038, z]} color={DARK_WOOD} />
      ))}

      {/* Pieux plantés dans le fond */}
      {POSTS.map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, -0.42, z]} castShadow>
          <cylinderGeometry args={[0.036, 0.042, 1.46, 7]} />
          <meshStandardMaterial color={DARK_WOOD} roughness={0.9} flatShading />
        </mesh>
      ))}

      {/* Lampadaire au bout du ponton, bouée de sauvetage accrochée à un pieu, seau et fût sur la tête */}
      <LampPost position={[-0.42, DECK + 0.013, LENGTH - 0.13]} height={0.62} />
      <mesh position={[-0.52, DECK + 0.03, HEAD_START + 0.075]} rotation-y={0.2} castShadow>
        <torusGeometry args={[0.07, 0.024, 6, 14]} />
        <meshStandardMaterial color="#e8791a" roughness={0.6} flatShading />
      </mesh>
      <Model url={BUCKET} position={[-0.16, DECK + 0.013, LENGTH - 0.22]} height={0.1} />
      <Model url={BARREL} position={[0.36, DECK + 0.013, HEAD_START + 0.16]} height={0.2} />

      {/* La barque et son amarre */}
      <mesh position={[0.52, DECK + 0.09, LENGTH - 0.04]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.044, 0.009, 5, 10]} />
        <meshStandardMaterial color={ROPE} roughness={0.9} />
      </mesh>
      <Tube
        from={[0.56, DECK + 0.09, LENGTH - 0.06]}
        to={[0.66, 0.1, LENGTH - 0.1]}
        radius={0.005}
        color={ROPE}
        segments={5}
        castShadow={false}
      />
      {/* Dernier brin : son repère a l'axe x pointé vers la barque, il pivote autour du nœud */}
      <group position={[0.66, 0.1, LENGTH - 0.1]} rotation-y={Math.atan2(-ROPE_END[2], ROPE_END[0])}>
        <group ref={ropeRef} userData={{ dynamic: true }}>
          <Tube
            from={[0, 0, 0]}
            to={[ROPE_REACH, ROPE_END[1], 0]}
            radius={0.005}
            color={ROPE}
            segments={5}
            castShadow={false}
          />
        </group>
      </group>
      <group ref={boatRef} position={[0.84, BOAT_REST, LENGTH - 0.42]} userData={{ dynamic: true }}>
        <Model url={BOAT} rotation={0.12} height={0.2} />
      </group>
    </group>
  );
}

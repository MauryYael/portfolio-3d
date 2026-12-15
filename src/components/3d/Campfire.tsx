import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, IcosahedronGeometry, Mesh, MeshStandardMaterial } from 'three';
import { ambientTime } from './utils/motion';
import { Model } from './Model';
import { preloadModels } from './modelCache';
import { Tube } from './Tube';

type Vec3 = [number, number, number];

interface CampfireProps {
  position: Vec3;
}

const NATURE = '/models/nature';

preloadModels(`${NATURE}/campfire_stones.glb`, `${NATURE}/log.glb`);
const LOG = '#7d573b';
/** Les bûches posées en faisceau : angle autour du foyer. */
const LOG_ANGLES = [0.3, 2.4, 4.5];
/** Les bouffées de fumée : la même boule facettée, décalée dans le temps. */
const SMOKE_PUFFS = [0, 1, 2, 3, 4, 5];
const SMOKE_GEOMETRY = new IcosahedronGeometry(1, 1);

/** Le feu de camp de la plage : cercle de pierres, bûches en faisceau, flammes, fumée, deux rondins pour s'asseoir. */
export function Campfire({ position }: CampfireProps) {
  const flamesRef = useRef<Group>(null);
  const smokeRef = useRef<Group>(null);

  // Les flammes s'étirent et se tassent : mutation via la ref, hors du rendu (ch. 7).
  useFrame(({ clock }) => {
    const flames = flamesRef.current;
    if (!flames) return;
    const time = ambientTime(clock);
    flames.children.forEach((flame, index) => {
      const pulse = 1 + Math.sin(time * (7 + index * 2.3) + index * 1.7) * 0.16;
      flame.scale.set(1 / Math.sqrt(pulse), pulse, 1 / Math.sqrt(pulse));
    });
    flames.rotation.y = Math.sin(time * 1.3) * 0.3;

    // La fumée : chaque bouffée monte, grossit, dérive avec le vent puis s'efface, en boucle.
    smokeRef.current?.children.forEach((child, index) => {
      const puff = child as Mesh<IcosahedronGeometry, MeshStandardMaterial>;
      const life = (time * 0.16 + index / SMOKE_PUFFS.length) % 1;
      puff.position.set(life * 0.2 + Math.sin(time * 0.9 + index * 2) * 0.015, 0.25 + life * 0.7, -life * 0.08);
      // Bouffée aplatie qui tourne sur elle-même : moins « boule » qu'une sphère régulière.
      const size = 0.03 + life * 0.07;
      puff.scale.set(size * 1.25, size * 0.78, size * 1.1);
      puff.rotation.set(index * 0.9, time * 0.35 + index * 1.7, index * 0.5);
      puff.material.opacity = 0.6 * Math.min(1, life * 8) * (1 - life);
    });
  });

  return (
    <group position={position}>
      <Model url={`${NATURE}/campfire_stones.glb`} position={[0, -0.01, 0]} height={0.065} />
      {LOG_ANGLES.map((angle) => (
        <Tube
          key={angle}
          from={[Math.cos(angle) * 0.1, 0.015, Math.sin(angle) * 0.1]}
          to={[-Math.cos(angle) * 0.015, 0.14, -Math.sin(angle) * 0.015]}
          radius={0.02}
          color={LOG}
          segments={6}
        />
      ))}
      <group ref={flamesRef} position={[0, 0.03, 0]} userData={{ dynamic: true }}>
        <mesh position={[0, 0.1, 0]}>
          <coneGeometry args={[0.07, 0.22, 6]} />
          <meshStandardMaterial color="#ff8a1e" emissive="#ff6a00" emissiveIntensity={1.6} flatShading />
        </mesh>
        <mesh position={[0.012, 0.075, 0.01]}>
          <coneGeometry args={[0.042, 0.15, 5]} />
          <meshStandardMaterial color="#ffd257" emissive="#ffc21a" emissiveIntensity={2} flatShading />
        </mesh>
        <mesh position={[-0.035, 0.06, -0.02]}>
          <coneGeometry args={[0.03, 0.11, 5]} />
          <meshStandardMaterial color="#ff8a1e" emissive="#ff5a00" emissiveIntensity={1.6} flatShading />
        </mesh>
      </group>

      <group ref={smokeRef} userData={{ dynamic: true }}>
        {SMOKE_PUFFS.map((puff) => (
          <mesh key={puff} geometry={SMOKE_GEOMETRY}>
            <meshStandardMaterial
              color="#e4e1db"
              transparent
              opacity={0}
              depthWrite={false}
              flatShading
              roughness={1}
            />
          </mesh>
        ))}
      </group>

      {/* Deux rondins pour s'asseoir autour du feu */}
      <Model url={`${NATURE}/log.glb`} position={[-0.4, -0.01, 0.08]} rotation={0.2} height={0.1} />
      <Model url={`${NATURE}/log.glb`} position={[0.1, -0.01, 0.44]} rotation={1.45} height={0.1} />
    </group>
  );
}

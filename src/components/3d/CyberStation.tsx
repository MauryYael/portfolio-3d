import { useMemo } from 'react';
import {
  createRackTexture,
  createShieldBoardTexture,
  createStatsBoardTexture,
  createTerminalTexture,
} from './utils/cyberTextures';
import { Antenna } from './Antenna';
import { Block } from './Block';
import { Flag } from './Flag';
import { GlowScreen } from './GlowScreen';
import { Model } from './Model';
import { preloadModels } from './modelCache';
import { SatelliteDish } from './SatelliteDish';
import { ServerRack } from './ServerRack';

type Vec3 = [number, number, number];

interface CyberStationProps {
  position: Vec3;
  rotation: number;
}

const WALL = '#e4ded1';
const TRIM = '#626a77';
const GLASS = '#7cc0e8';
const METAL = '#9aa3ae';

const BENCH = '/models/furniture/bench.glb';
preloadModels(BENCH);

// Repères verticaux du bâtiment (le sol de la dalle est à y = 0.05).
const FLOOR = 0.05;
const GROUND_HEIGHT = 0.62;
const UPPER_HEIGHT = 0.4;
const UPPER_BASE = FLOOR + GROUND_HEIGHT + 0.06;
const ROOF = UPPER_BASE + UPPER_HEIGHT + 0.06;

// Bâtiment principal (centré en x = -0.35) et cour des serveurs à droite.
const BUILDING_X = -0.35;
const RACKS_X = [0.52, 0.74, 0.96, 1.18];

/**
 * Le Pôle Cyber & Académique (maquette, en formes simples) :
 * un bâtiment technique sur deux niveaux coiffé d'une coupole d'observatoire,
 * des antennes et une parabole sur le toit, un écran de terminal en façade,
 * et une cour de baies de serveurs clôturée. Façade vers +z.
 */
export function CyberStation({ position, rotation }: CyberStationProps) {
  // Textures dessinées une fois pour toutes (valeurs dérivées, pas de state).
  const textures = useMemo(
    () => ({
      terminal: createTerminalTexture(),
      rack: createRackTexture(),
      shield: createShieldBoardTexture(),
      stats: createStatsBoardTexture(),
    }),
    [],
  );

  const frontZ = -0.15 + 0.45;
  const upperFrontZ = -0.25 + 0.35;
  const backZ = -0.15 - 0.45;

  return (
    <group position={position} rotation-y={rotation}>
      {/* Dalle technique : elle unifie bâtiment et cour */}
      <Block size={[2.6, 0.24, 1.75]} position={[0.18, FLOOR - 0.12, 0.02]} color="#d3cdc0" />
      <Block size={[0.5, 0.02, 0.4]} position={[BUILDING_X, FLOOR + 0.01, 0.55]} color="#bdb6a8" />

      {/* Rez-de-chaussée */}
      <Block size={[1.25, GROUND_HEIGHT, 0.9]} position={[BUILDING_X, FLOOR + GROUND_HEIGHT / 2, -0.15]} color={WALL} />
      <Block size={[1.31, 0.06, 0.96]} position={[BUILDING_X, FLOOR + GROUND_HEIGHT + 0.03, -0.15]} color={TRIM} />
      <Block size={[1.27, 0.05, 0.92]} position={[BUILDING_X, FLOOR + 0.025, -0.15]} color="#b9b3a6" />

      {/* Porte vitrée et son encadrement */}
      <Block size={[0.42, 0.47, 0.02]} position={[BUILDING_X + 0.2, FLOOR + 0.235, frontZ + 0.005]} color={TRIM} />
      <mesh position={[BUILDING_X + 0.2, FLOOR + 0.215, frontZ + 0.018]}>
        <boxGeometry args={[0.34, 0.41, 0.01]} />
        <meshStandardMaterial color={GLASS} emissive="#3d8fc4" emissiveIntensity={0.35} roughness={0.2} />
      </mesh>
      <Block size={[0.012, 0.41, 0.012]} position={[BUILDING_X + 0.2, FLOOR + 0.215, frontZ + 0.026]} color={TRIM} />

      {/* Écran de terminal en façade, à gauche de la porte */}
      <GlowScreen
        position={[BUILDING_X - 0.3, FLOOR + 0.22, frontZ + 0.02]}
        width={0.42}
        height={0.27}
        texture={textures.terminal}
      />

      {/* Fenêtres latérales du rez-de-chaussée */}
      {[-0.05, 0.25].map((z) => (
        <mesh key={z} position={[BUILDING_X + 0.627, FLOOR + 0.36, z - 0.15]}>
          <boxGeometry args={[0.01, 0.2, 0.22]} />
          <meshStandardMaterial color={GLASS} emissive="#3d8fc4" emissiveIntensity={0.25} roughness={0.2} />
        </mesh>
      ))}

      {/* Étage */}
      <Block
        size={[0.92, UPPER_HEIGHT, 0.7]}
        position={[BUILDING_X, UPPER_BASE + UPPER_HEIGHT / 2, -0.25]}
        color={WALL}
      />
      <Block size={[0.98, 0.06, 0.76]} position={[BUILDING_X, ROOF - 0.03, -0.25]} color={TRIM} />
      {[-0.29, 0, 0.29].map((x) => (
        <group key={x} position={[BUILDING_X + x, UPPER_BASE + 0.21, upperFrontZ + 0.006]}>
          <Block size={[0.24, 0.21, 0.015]} position={[0, 0, 0]} color={TRIM} />
          <mesh position={[0, 0, 0.01]}>
            <boxGeometry args={[0.2, 0.17, 0.02]} />
            <meshStandardMaterial color={GLASS} emissive="#3d8fc4" emissiveIntensity={0.3} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Coupole d'observatoire */}
      <group position={[BUILDING_X, ROOF, -0.27]}>
        <mesh position={[0, 0.07, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.29, 0.31, 0.14, 24]} />
          <meshStandardMaterial color="#c8ccd3" roughness={0.7} />
        </mesh>
        <group position={[0, 0.14, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.29, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#f5f5f2" roughness={0.45} />
          </mesh>
          {/* Fente d'observation, tournée vers l'avant */}
          <mesh>
            <sphereGeometry args={[0.292, 4, 14, Math.PI / 2 - 0.16, 0.32, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#2a3140" roughness={0.6} side={2} />
          </mesh>
          {/* Lunette qui dépasse de la fente */}
          <mesh position={[0, 0.17, 0.16]} rotation-x={0.9}>
            <cylinderGeometry args={[0.035, 0.045, 0.22, 10]} />
            <meshStandardMaterial color="#3b4252" roughness={0.5} />
          </mesh>
        </group>
      </group>

      {/* Toit : antennes et parabole */}
      <Antenna position={[BUILDING_X - 0.4, ROOF, -0.5]} height={0.62} />
      <Antenna position={[BUILDING_X + 0.38, ROOF, -0.52]} height={0.48} phase={1.7} />
      <SatelliteDish position={[BUILDING_X + 0.48, FLOOR + GROUND_HEIGHT + 0.06, 0.14]} rotation={-0.25} scale={1.05} />
      <Block
        size={[0.2, 0.08, 0.14]}
        position={[BUILDING_X - 0.45, FLOOR + GROUND_HEIGHT + 0.1, 0.13]}
        color="#c8ccd3"
      />

      {/* Cour des serveurs */}
      <Block size={[1.0, 0.025, 0.55]} position={[0.85, FLOOR + 0.012, -0.12]} color="#a9a397" />
      {RACKS_X.map((x, index) => (
        <ServerRack key={x} position={[x, FLOOR + 0.025, -0.12]} faceTexture={textures.rack} phase={index * 1.3} />
      ))}
      {/* Chemin de câbles entre le bâtiment et les baies */}
      <Block size={[0.32, 0.03, 0.06]} position={[0.2, FLOOR + GROUND_HEIGHT - 0.12, -0.12]} color={TRIM} />
      <Block
        size={[0.03, GROUND_HEIGHT - 0.12, 0.06]}
        position={[0.36, FLOOR + (GROUND_HEIGHT - 0.12) / 2, -0.12]}
        color={TRIM}
      />

      {/* Panneaux d'affichage derrière les baies */}
      <GlowScreen
        position={[0.62, FLOOR, -0.55]}
        width={0.36}
        height={0.22}
        texture={textures.shield}
        poleHeight={0.42}
      />
      <GlowScreen
        position={[1.08, FLOOR, -0.55]}
        width={0.36}
        height={0.22}
        texture={textures.stats}
        poleHeight={0.42}
      />

      {/* Clôture basse autour de la cour */}
      {[0.42, 0.66, 0.9, 1.14, 1.38].map((x) => (
        <Block key={`front-${x}`} size={[0.025, 0.2, 0.025]} position={[x, FLOOR + 0.1, 0.28]} color={METAL} />
      ))}
      <Block size={[0.98, 0.02, 0.015]} position={[0.9, FLOOR + 0.17, 0.28]} color={METAL} />
      <Block size={[0.98, 0.02, 0.015]} position={[0.9, FLOOR + 0.08, 0.28]} color={METAL} />
      {[0.04, -0.2, -0.44, -0.68].map((z) => (
        <Block key={`side-${z}`} size={[0.025, 0.2, 0.025]} position={[1.38, FLOOR + 0.1, z]} color={METAL} />
      ))}
      <Block size={[0.015, 0.02, 0.96]} position={[1.38, FLOOR + 0.17, -0.2]} color={METAL} />
      <Block size={[0.015, 0.02, 0.96]} position={[1.38, FLOOR + 0.08, -0.2]} color={METAL} />

      {/* Façade arrière : porte de service, fenêtres, climatisation et gaine technique */}
      <Block size={[0.26, 0.44, 0.02]} position={[BUILDING_X, FLOOR + 0.22, backZ - 0.006]} color={TRIM} />
      <Block size={[0.2, 0.39, 0.02]} position={[BUILDING_X, FLOOR + 0.2, backZ - 0.012]} color="#8a93a0" />
      <Block size={[0.02, 0.03, 0.02]} position={[BUILDING_X + 0.06, FLOOR + 0.2, backZ - 0.024]} color="#d9b24a" />
      <Block size={[0.34, 0.03, 0.14]} position={[BUILDING_X, FLOOR + 0.015, backZ - 0.08]} color="#bdb6a8" />
      {[-0.4, 0.4].map((x) => (
        <group key={x} position={[BUILDING_X + x, FLOOR + 0.36, backZ - 0.006]}>
          <Block size={[0.24, 0.22, 0.015]} position={[0, 0, 0]} color={TRIM} />
          <mesh position={[0, 0, -0.008]}>
            <boxGeometry args={[0.2, 0.18, 0.012]} />
            <meshStandardMaterial color={GLASS} emissive="#3d8fc4" emissiveIntensity={0.3} roughness={0.2} />
          </mesh>
        </group>
      ))}
      {[-0.23, 0.23].map((x) => (
        <group key={x} position={[BUILDING_X + x, UPPER_BASE + 0.21, backZ - 0.006]}>
          <Block size={[0.24, 0.21, 0.015]} position={[0, 0, 0]} color={TRIM} />
          <mesh position={[0, 0, -0.008]}>
            <boxGeometry args={[0.2, 0.17, 0.012]} />
            <meshStandardMaterial color={GLASS} emissive="#3d8fc4" emissiveIntensity={0.3} roughness={0.2} />
          </mesh>
        </group>
      ))}
      <Block size={[0.26, 0.2, 0.13]} position={[BUILDING_X - 0.42, FLOOR + 0.1, backZ - 0.11]} color="#c8ccd3" />
      <mesh position={[BUILDING_X - 0.42, FLOOR + 0.1, backZ - 0.177]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.07, 0.07, 0.008, 14]} />
        <meshStandardMaterial color="#3b4252" roughness={0.6} />
      </mesh>
      <Block
        size={[0.035, ROOF - FLOOR - 0.1, 0.035]}
        position={[BUILDING_X + 0.3, FLOOR + (ROOF - FLOOR - 0.1) / 2, backZ - 0.02]}
        color={METAL}
      />

      {/* Fenêtres du côté gauche, rez-de-chaussée et étage */}
      <mesh position={[BUILDING_X - 0.627, FLOOR + 0.36, -0.15]}>
        <boxGeometry args={[0.01, 0.2, 0.36]} />
        <meshStandardMaterial color={GLASS} emissive="#3d8fc4" emissiveIntensity={0.25} roughness={0.2} />
      </mesh>
      <Block size={[0.012, 0.2, 0.014]} position={[BUILDING_X - 0.63, FLOOR + 0.36, -0.15]} color={TRIM} />
      {[-1, 1].map((side) => (
        <mesh key={side} position={[BUILDING_X + side * 0.462, UPPER_BASE + 0.21, -0.25]}>
          <boxGeometry args={[0.01, 0.17, 0.3]} />
          <meshStandardMaterial color={GLASS} emissive="#3d8fc4" emissiveIntensity={0.25} roughness={0.2} />
        </mesh>
      ))}

      {/* Devant le bâtiment : un banc, et le drapeau orange du pôle */}
      <Model url={BENCH} position={[BUILDING_X - 0.42, FLOOR, 0.58]} height={0.16} />
      <Flag position={[-1.03, FLOOR, 0.72]} height={1.1} color="#e8791a" wind={2.85} />
    </group>
  );
}

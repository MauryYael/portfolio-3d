import { useMemo } from 'react';
import { ExtrudeGeometry, Shape } from 'three';
import { Block } from './Block';
import { Model } from './Model';
import { preloadModels } from './modelCache';
import { Surfboard } from './Surfboard';
import { Tube } from './Tube';

type Vec3 = [number, number, number];

interface GarageProps {
  position: Vec3;
  rotation: number;
}

const WALL = '#f1e6cf';
const PLINTH = '#cdbfa3';
const INSIDE = '#6f5f51';
const ROOF = '#8b5a3c';
const ROOF_DARK = '#74482f';
const WOOD = '#a0704c';
const WOOD_DARK = '#7d573b';
const STEEL = '#aab1ba';

// Dimensions du bâtiment : largeur (x), profondeur (z), hauteur des murs, épaisseur.
const WIDTH = 1.5;
const DEPTH = 1.3;
const HEIGHT = 0.78;
const THICK = 0.07;
const FLOOR = 0.06;
const RISE = 0.36;
const EAVES = FLOOR + HEIGHT;
const SLOPE = Math.atan(RISE / (WIDTH / 2));
const OVERHANG = 0.13;
const ROOF_RUN = WIDTH / 2 + OVERHANG;
const ROOF_LENGTH = ROOF_RUN / Math.cos(SLOPE);
const BACK = -DEPTH / 2 + THICK;
const SURVIVAL = '/models/survival';

preloadModels(`${SURVIVAL}/barrel.glb`, `${SURVIVAL}/box-large.glb`, `${SURVIVAL}/box.glb`);

// Bidons de l'étagère : [couleur, position le long du mur].
const CANS: [string, number][] = [
  ['#0270e1', -0.08],
  ['#e8791a', 0.04],
  ['#12a594', 0.16],
];
// Pieds de l'établi : [x, z] depuis le mur du fond.
const BENCH_LEGS: [number, number][] = [
  [0, 0.04],
  [0, 0.24],
  [0.52, 0.04],
  [0.52, 0.24],
];

/** Un pignon : le triangle de mur sous le toit, à l'avant et à l'arrière. */
function createGableGeometry() {
  const triangle = new Shape();
  triangle.moveTo(-WIDTH / 2, 0);
  triangle.lineTo(WIDTH / 2, 0);
  triangle.lineTo(0, RISE);
  triangle.closePath();
  return new ExtrudeGeometry(triangle, { depth: THICK, bevelEnabled: false });
}

/**
 * Le garage du Pôle Perso (maquette, Kenney n'en propose pas) : toit à deux pans,
 * rideau métallique à moitié remonté, atelier à l'intérieur, planches de surf sur le côté.
 * L'ouverture regarde vers +z.
 */
export function Garage({ position, rotation }: GarageProps) {
  const gable = useMemo(() => createGableGeometry(), []);

  return (
    <group position={position} rotation-y={rotation}>
      {/* Dalle et seuil en béton */}
      <Block size={[WIDTH + 0.16, FLOOR + 0.04, DEPTH + 0.16]} position={[0, FLOOR / 2 - 0.02, 0]} color="#c2bbae" />
      <Block size={[1.3, 0.05, 0.46]} position={[0, 0.012, DEPTH / 2 + 0.3]} color="#b5aea1" />

      {/* Murs, piliers de façade et linteau */}
      <Block size={[WIDTH, HEIGHT, THICK]} position={[0, FLOOR + HEIGHT / 2, -DEPTH / 2 + THICK / 2]} color={WALL} />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Block
            size={[THICK, HEIGHT, DEPTH]}
            position={[side * (WIDTH / 2 - THICK / 2), FLOOR + HEIGHT / 2, 0]}
            color={WALL}
          />
          <Block
            size={[0.15, HEIGHT, THICK]}
            position={[side * (WIDTH / 2 - 0.075), FLOOR + HEIGHT / 2, DEPTH / 2 - THICK / 2]}
            color={WALL}
          />
          {/* Soubassement plus foncé */}
          <Block
            size={[THICK + 0.02, 0.11, DEPTH + 0.02]}
            position={[side * (WIDTH / 2 - THICK / 2), FLOOR + 0.055, 0]}
            color={PLINTH}
          />
          <Block
            size={[0.17, 0.11, THICK + 0.02]}
            position={[side * (WIDTH / 2 - 0.075), FLOOR + 0.055, DEPTH / 2 - THICK / 2]}
            color={PLINTH}
          />
          {/* Parois intérieures sombres : l'intérieur paraît profond */}
          <Block
            size={[0.01, HEIGHT - 0.02, DEPTH - 2 * THICK]}
            position={[side * (WIDTH / 2 - THICK - 0.006), FLOOR + HEIGHT / 2, 0]}
            color={INSIDE}
          />
        </group>
      ))}
      <Block
        size={[WIDTH + 0.02, 0.11, THICK + 0.02]}
        position={[0, FLOOR + 0.055, -DEPTH / 2 + THICK / 2]}
        color={PLINTH}
      />
      {/* Le linteau remonte un peu dans le pignon : aucun jour entre les deux pièces */}
      <Block size={[WIDTH, 0.18, THICK]} position={[0, EAVES - 0.07, DEPTH / 2 - THICK / 2]} color={WALL} />
      <Block size={[WIDTH - 2 * THICK, 0.012, DEPTH - 2 * THICK]} position={[0, FLOOR + 0.006, 0]} color="#a59d90" />
      <Block
        size={[WIDTH - 2 * THICK, HEIGHT - 0.02, 0.01]}
        position={[0, FLOOR + HEIGHT / 2, BACK + 0.006]}
        color={INSIDE}
      />

      {/* Pignons avant et arrière, œil-de-bœuf en façade */}
      <mesh geometry={gable} position={[0, EAVES, DEPTH / 2 - THICK]} castShadow receiveShadow>
        <meshStandardMaterial color={WALL} roughness={0.9} />
      </mesh>
      <mesh geometry={gable} position={[0, EAVES, -DEPTH / 2]} castShadow receiveShadow>
        <meshStandardMaterial color={WALL} roughness={0.9} />
      </mesh>
      <mesh position={[0, EAVES + 0.12, DEPTH / 2 + 0.004]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.085, 0.085, 0.02, 16]} />
        <meshStandardMaterial color={PLINTH} roughness={0.9} />
      </mesh>
      <mesh position={[0, EAVES + 0.12, DEPTH / 2 + 0.009]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.06, 0.06, 0.02, 16]} />
        <meshStandardMaterial color="#7cc0e8" emissive="#3d8fc4" emissiveIntensity={0.3} roughness={0.2} />
      </mesh>

      {/* Toit à deux pans, nervures et faîtage */}
      {[-1, 1].map((side) => (
        <group
          key={side}
          position={[side * (ROOF_RUN / 2), EAVES + RISE - (ROOF_RUN / 2) * Math.tan(SLOPE) + 0.035, 0]}
          rotation-z={-side * SLOPE}
        >
          <Block size={[ROOF_LENGTH, 0.05, DEPTH + 0.26]} position={[0, 0, 0]} color={ROOF} />
          {[-0.32, -0.1, 0.12, 0.34].map((x) => (
            <Block key={x} size={[0.03, 0.014, DEPTH + 0.26]} position={[x, 0.03, 0]} color={ROOF_DARK} />
          ))}
        </group>
      ))}
      <Block size={[0.1, 0.05, DEPTH + 0.28]} position={[0, EAVES + RISE + 0.05, 0]} color={ROOF_DARK} />

      {/* Rideau métallique aux deux tiers remonté */}
      {[0, 1].map((slat) => (
        <Block
          key={slat}
          size={[WIDTH - 0.3, 0.084, 0.03]}
          position={[0, EAVES - 0.196 - slat * 0.078, DEPTH / 2 - THICK / 2]}
          color={slat % 2 === 0 ? '#d7d1c5' : '#c8c1b4'}
        />
      ))}
      <Block size={[WIDTH - 0.3, 0.03, 0.045]} position={[0, EAVES - 0.332, DEPTH / 2 - THICK / 2]} color="#8d8678" />

      {/* Atelier : panneau à outils, établi, caisse rouge */}
      <Block size={[0.52, 0.27, 0.015]} position={[0.26, FLOOR + 0.5, BACK + 0.02]} color="#c98b4f" />
      <Block size={[0.028, 0.15, 0.012]} position={[0.1, FLOOR + 0.5, BACK + 0.032]} color={STEEL} />
      <Block size={[0.028, 0.12, 0.012]} position={[0.17, FLOOR + 0.515, BACK + 0.032]} color={STEEL} />
      <Block size={[0.024, 0.13, 0.012]} position={[0.26, FLOOR + 0.495, BACK + 0.032]} color="#d9412f" />
      <Block size={[0.075, 0.035, 0.014]} position={[0.26, FLOOR + 0.565, BACK + 0.033]} color={STEEL} />
      <Block size={[0.12, 0.06, 0.012]} position={[0.4, FLOOR + 0.53, BACK + 0.032]} color="#0270e1" />
      <Block size={[0.03, 0.07, 0.012]} position={[0.435, FLOOR + 0.465, BACK + 0.032]} color="#e8791a" />
      <Block size={[0.6, 0.035, 0.24]} position={[0.26, FLOOR + 0.285, BACK + 0.14]} color={WOOD} />
      <Block size={[0.54, 0.02, 0.2]} position={[0.26, FLOOR + 0.11, BACK + 0.14]} color={WOOD_DARK} />
      {BENCH_LEGS.map(([x, z]) => (
        <Block
          key={`${x}-${z}`}
          size={[0.035, 0.27, 0.035]}
          position={[x, FLOOR + 0.135, BACK + z]}
          color={WOOD_DARK}
        />
      ))}
      <Block size={[0.17, 0.085, 0.1]} position={[0.14, FLOOR + 0.345, BACK + 0.14]} color="#d9412f" />
      <Block size={[0.1, 0.012, 0.02]} position={[0.14, FLOOR + 0.4, BACK + 0.14]} color="#2c2f34" />
      <Block size={[0.07, 0.07, 0.09]} position={[0.43, FLOOR + 0.335, BACK + 0.16]} color="#5d6470" />

      {/* Pile de pneus, bidons et casque sur l'étagère */}
      {[0, 1, 2].map((tire) => (
        <mesh
          key={tire}
          position={[-0.46, FLOOR + 0.045 + tire * 0.085, BACK + 0.2]}
          rotation-x={Math.PI / 2}
          castShadow
        >
          <torusGeometry args={[0.085, 0.042, 7, 16]} />
          <meshStandardMaterial color="#1f2125" roughness={0.95} flatShading />
        </mesh>
      ))}
      {[0.38, 0.58].map((y) => (
        <Block key={y} size={[0.15, 0.02, 0.56]} position={[-WIDTH / 2 + THICK + 0.085, FLOOR + y, 0.1]} color={WOOD} />
      ))}
      {CANS.map(([color, z]) => (
        <mesh key={color} position={[-WIDTH / 2 + THICK + 0.085, FLOOR + 0.435, z]} castShadow>
          <cylinderGeometry args={[0.035, 0.035, 0.09, 10]} />
          <meshStandardMaterial color={color} roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[-WIDTH / 2 + THICK + 0.09, FLOOR + 0.645, 0.22]} scale={[1, 0.9, 1.15]} castShadow>
        <sphereGeometry args={[0.065, 10, 8]} />
        <meshStandardMaterial color="#74c41f" roughness={0.4} flatShading />
      </mesh>
      <Block size={[0.02, 0.035, 0.085]} position={[-WIDTH / 2 + THICK + 0.145, FLOOR + 0.64, 0.25]} color="#1f2125" />
      <Block size={[0.09, 0.12, 0.055]} position={[0.52, FLOOR + 0.06, 0.38]} color="#d9412f" />

      {/* Lampe d'atelier suspendue au faîtage */}
      <Tube
        from={[0, EAVES + RISE - 0.05, 0.1]}
        to={[0, EAVES - 0.02, 0.1]}
        radius={0.005}
        color="#2c2f34"
        castShadow={false}
      />
      <mesh position={[0, EAVES - 0.05, 0.1]}>
        <sphereGeometry args={[0.04, 10, 8]} />
        <meshStandardMaterial color="#fff1c2" emissive="#ffd257" emissiveIntensity={1.2} />
      </mesh>
      {/* La lampe éclaire vraiment l'atelier, sinon l'intérieur reste dans l'ombre du toit */}
      <pointLight position={[0, EAVES - 0.14, 0.1]} intensity={0.55} distance={1.7} decay={1.6} color="#ffe3ad" />

      {/* Fenêtre sur le mur de gauche */}
      <Block size={[0.02, 0.26, 0.38]} position={[-WIDTH / 2 - 0.006, FLOOR + 0.48, 0.05]} color={PLINTH} />
      <mesh position={[-WIDTH / 2 - 0.012, FLOOR + 0.48, 0.05]}>
        <boxGeometry args={[0.02, 0.2, 0.32]} />
        <meshStandardMaterial color="#7cc0e8" emissive="#3d8fc4" emissiveIntensity={0.3} roughness={0.2} />
      </mesh>
      <Block size={[0.024, 0.2, 0.014]} position={[-WIDTH / 2 - 0.013, FLOOR + 0.48, 0.05]} color={PLINTH} />

      {/* Mur du fond : fenêtre à volets, œil-de-bœuf dans le pignon, échelle accrochée */}
      <Block size={[0.4, 0.28, 0.02]} position={[-0.3, FLOOR + 0.47, -DEPTH / 2 - 0.006]} color={PLINTH} />
      <mesh position={[-0.3, FLOOR + 0.47, -DEPTH / 2 - 0.012]}>
        <boxGeometry args={[0.34, 0.22, 0.02]} />
        <meshStandardMaterial color="#7cc0e8" emissive="#3d8fc4" emissiveIntensity={0.3} roughness={0.2} />
      </mesh>
      <Block size={[0.014, 0.22, 0.024]} position={[-0.3, FLOOR + 0.47, -DEPTH / 2 - 0.013]} color={PLINTH} />
      <Block size={[0.46, 0.022, 0.05]} position={[-0.3, FLOOR + 0.32, -DEPTH / 2 - 0.02]} color={PLINTH} />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Block
            size={[0.13, 0.28, 0.016]}
            position={[-0.3 + side * 0.27, FLOOR + 0.47, -DEPTH / 2 - 0.01]}
            color="#12a594"
          />
          {[-0.07, 0.07].map((y) => (
            <Block
              key={y}
              size={[0.1, 0.02, 0.006]}
              position={[-0.3 + side * 0.27, FLOOR + 0.47 + y, -DEPTH / 2 - 0.02]}
              color="#0e8073"
            />
          ))}
        </group>
      ))}
      <mesh position={[0, EAVES + 0.12, -DEPTH / 2 - 0.004]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.085, 0.085, 0.02, 16]} />
        <meshStandardMaterial color={PLINTH} roughness={0.9} />
      </mesh>
      <mesh position={[0, EAVES + 0.12, -DEPTH / 2 - 0.009]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.06, 0.06, 0.02, 16]} />
        <meshStandardMaterial color="#7cc0e8" emissive="#3d8fc4" emissiveIntensity={0.3} roughness={0.2} />
      </mesh>
      {[0.3, 0.44].map((y) => (
        <Block key={y} size={[0.56, 0.022, 0.018]} position={[0.38, FLOOR + y, -DEPTH / 2 - 0.03]} color={WOOD} />
      ))}
      {[0.14, 0.24, 0.34, 0.44, 0.54, 0.62].map((x) => (
        <Block key={x} size={[0.016, 0.14, 0.012]} position={[x, FLOOR + 0.37, -DEPTH / 2 - 0.03]} color={WOOD_DARK} />
      ))}
      {[0.2, 0.56].map((x) => (
        <Block key={x} size={[0.02, 0.03, 0.04]} position={[x, FLOOR + 0.275, -DEPTH / 2 - 0.02]} color={STEEL} />
      ))}

      {/* Râtelier à planches sur le mur de droite */}
      {[-0.46, -0.08, 0.3].map((z) => (
        <Tube
          key={z}
          from={[WIDTH / 2, FLOOR + 0.52, z]}
          to={[WIDTH / 2 + 0.2, FLOOR + 0.52, z]}
          radius={0.012}
          color={WOOD_DARK}
        />
      ))}
      <Surfboard
        position={[WIDTH / 2 + 0.2, 0.02, -0.26]}
        rotation={Math.PI / 2}
        lean={0.2}
        length={0.86}
        color="#fdf8ee"
        stripe="#12a594"
      />
      <Surfboard
        position={[WIDTH / 2 + 0.22, 0.02, 0.1]}
        rotation={Math.PI / 2}
        lean={0.22}
        roll={0.05}
        length={0.78}
        color="#ffd9a8"
        stripe="#e8791a"
      />

      {/* Fût et caisses contre le mur de gauche */}
      <Model url={`${SURVIVAL}/barrel.glb`} position={[-WIDTH / 2 - 0.16, 0.02, -0.42]} height={0.26} />
      <Model
        url={`${SURVIVAL}/box-large.glb`}
        position={[-WIDTH / 2 - 0.17, 0.02, -0.14]}
        rotation={0.2}
        height={0.2}
      />
      <Model url={`${SURVIVAL}/box.glb`} position={[-WIDTH / 2 - 0.15, 0.21, -0.15]} rotation={-0.3} height={0.12} />
    </group>
  );
}

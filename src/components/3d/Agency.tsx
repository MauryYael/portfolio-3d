import { Awning } from './Awning';
import { Block } from './Block';
import { FilmCamera } from './FilmCamera';
import { LampPost } from './LampPost';
import { Model } from './Model';
import { preloadModels } from './modelCache';
import { Parasol } from './Parasol';
import { ShopSign } from './ShopSign';

type Vec3 = [number, number, number];

interface AgencyProps {
  position: Vec3;
  /** La façade regarde vers +z quand la rotation vaut 0. */
  rotation: number;
}

const CITY = '/models/city';
const FURNITURE = '/models/furniture';
const NATURE = '/models/nature';

preloadModels(
  `${CITY}/building-e.glb`,
  `${FURNITURE}/chair.glb`,
  `${FURNITURE}/laptop.glb`,
  `${FURNITURE}/pottedPlant.glb`,
  `${NATURE}/flower_yellowB.glb`,
  `${NATURE}/plant_bushSmall.glb`,
);

const WOODS = ['#b98a5e', '#a97c52', '#c2946a'];
const DARK_WOOD = '#7d573b';
const TRIM = '#5d6470';
const FRAME = '#565c6b';
const GLASS = '#6aa5d6';

// Repères du bâtiment Kenney, une fois mis à l'échelle (hauteur 1,15) et retourné :
// le bloc à étage est à gauche (façade en z = 0,6), l'aile basse à droite (façade en z = 0,5).
const FACADE = 0.6;
const WING_CENTER = 0.56;
const WING_ROOF = 0.68;
const DOOR_X = -0.26;
// Murs latéraux : plans x = ±1,03, centrés un peu en arrière (z = -0,055).
const SIDE_WALL = 1.03;
const SIDE_CENTER = -0.055;

// Terrasse en bois devant la façade.
const DECK_WIDTH = 2.3;
const DECK_NEAR = 0.55;
const DECK_FAR = 2.11;
const DECK_TOP = 0.06;
const PLANK = 0.12;
const PLANK_COUNT = Math.round((DECK_FAR - DECK_NEAR) / PLANK);
const TABLES: [number, number][] = [
  [-0.6, 1.52],
  [0.56, 1.62],
];
const RAIL_POSTS = [0.75, 1.2, 1.65, 2.07];

interface SideWindowProps {
  /** -1 : mur de gauche (bloc à étage), 1 : mur de droite (aile basse). */
  side: number;
  y: number;
  width?: number;
}

/** Fenêtre à deux vitres sur un mur latéral, dans le style de celles du modèle. */
function SideWindow({ side, y, width = 0.46 }: SideWindowProps) {
  const x = side * SIDE_WALL;
  return (
    <>
      <Block size={[0.03, 0.25, width]} position={[x + side * 0.008, y, SIDE_CENTER]} color={FRAME} />
      {[-1, 1].map((half) => (
        <Block
          key={half}
          size={[0.012, 0.17, width / 2 - 0.04]}
          position={[x + side * 0.02, y + 0.005, SIDE_CENTER + half * (width / 4 - 0.004)]}
          color={GLASS}
        />
      ))}
      <Block size={[0.06, 0.022, width + 0.05]} position={[x + side * 0.03, y - 0.135, SIDE_CENTER]} color={FRAME} />
    </>
  );
}

/**
 * Le QG CodaCut : l'agence (modèle Kenney), son auvent rayé au-dessus de la porte,
 * l'enseigne posée sur le toit de l'aile, et la terrasse en bois avec ses tables.
 */
export function Agency({ position, rotation }: AgencyProps) {
  return (
    <group position={position} rotation-y={rotation}>
      {/* Le modèle est retourné : sa vraie façade (porte et fenêtres) regarde le visiteur */}
      <Model url={`${CITY}/building-e.glb`} position={[0, -0.03, 0]} rotation={Math.PI} height={1.15} />
      <Awning position={[DOOR_X, -0.01, FACADE + 0.2]} rotation={0} />
      <ShopSign position={[WING_CENTER, WING_ROOF + 0.25, 0.26]} rotation={0} width={0.96} legs={0.08} doubleSided />

      {/* Murs latéraux : fenêtres (le modèle les laisse aveugles) et descente de gouttière */}
      <SideWindow side={-1} y={0.29} />
      <SideWindow side={-1} y={0.83} />
      <SideWindow side={1} y={0.29} />
      <Block size={[0.03, 1.03, 0.03]} position={[-SIDE_WALL - 0.03, 0.54, -0.49]} color={TRIM} />
      <Block size={[0.03, 0.03, 0.07]} position={[-SIDE_WALL - 0.03, 0.04, -0.47]} color={TRIM} />

      {/* Terrasse : planches, bandeau et poteaux (le terrain descend vers la plage) */}
      {Array.from({ length: PLANK_COUNT }, (_, index) => (
        <Block
          key={index}
          size={[DECK_WIDTH + (index % 2) * 0.02, 0.03, PLANK - 0.012]}
          position={[0, DECK_TOP - 0.015, DECK_NEAR + PLANK / 2 + index * PLANK]}
          color={WOODS[index % WOODS.length]}
        />
      ))}
      <Block size={[DECK_WIDTH, 0.08, 0.03]} position={[0, DECK_TOP - 0.06, DECK_FAR]} color={DARK_WOOD} />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Block
            size={[0.03, 0.08, DECK_FAR - DECK_NEAR]}
            position={[side * (DECK_WIDTH / 2), DECK_TOP - 0.06, (DECK_NEAR + DECK_FAR) / 2]}
            color={DARK_WOOD}
          />
          {[0.75, DECK_FAR - 0.04].map((z) => (
            <Block
              key={z}
              size={[0.07, 0.5, 0.07]}
              position={[side * (DECK_WIDTH / 2 - 0.04), DECK_TOP - 0.27, z]}
              color={DARK_WOOD}
            />
          ))}
        </group>
      ))}
      <Block size={[0.07, 0.5, 0.07]} position={[0, DECK_TOP - 0.27, DECK_FAR - 0.04]} color={DARK_WOOD} />

      {/* Marche du côté où arrive le chemin */}
      <Block size={[0.24, 0.035, 0.6]} position={[DECK_WIDTH / 2 + 0.13, 0.012, 1.55]} color={WOODS[1]} />

      {/* Garde-corps du côté mer */}
      {RAIL_POSTS.map((z) => (
        <Block
          key={z}
          size={[0.04, 0.26, 0.04]}
          position={[-DECK_WIDTH / 2 + 0.03, DECK_TOP + 0.13, z]}
          color={DARK_WOOD}
        />
      ))}
      {[0.14, 0.25].map((y) => (
        <Block
          key={y}
          size={[0.025, 0.03, RAIL_POSTS[RAIL_POSTS.length - 1] - RAIL_POSTS[0]]}
          position={[-DECK_WIDTH / 2 + 0.03, DECK_TOP + y, (RAIL_POSTS[0] + RAIL_POSTS[RAIL_POSTS.length - 1]) / 2]}
          color={WOODS[0]}
        />
      ))}

      {/* Tables sous parasol, chaises, portable ouvert sur une table */}
      {TABLES.map(([x, z]) => (
        <group key={x} position={[x, DECK_TOP, z]}>
          <Parasol position={[0, 0, 0]} />
          <Model url={`${FURNITURE}/chair.glb`} position={[0.25, 0, 0.02]} rotation={-Math.PI / 2} height={0.22} />
          <Model url={`${FURNITURE}/chair.glb`} position={[-0.25, 0, -0.02]} rotation={Math.PI / 2} height={0.22} />
        </group>
      ))}
      <Model
        url={`${FURNITURE}/laptop.glb`}
        position={[TABLES[1][0] + 0.03, DECK_TOP + 0.213, TABLES[1][1] + 0.02]}
        rotation={-1.2}
        height={0.075}
      />

      {/* Caméra sur trépied au coin de la terrasse : le « montage vidéo » de l'enseigne */}
      <FilmCamera position={[-0.92, DECK_TOP, 1.9]} rotation={-0.55} />

      {/* Jardinière fleurie le long de l'aile, plantes en pot de part et d'autre de la porte */}
      <Block size={[0.86, 0.13, 0.15]} position={[WING_CENTER, DECK_TOP + 0.065, FACADE - 0.01]} color={TRIM} />
      <Block size={[0.8, 0.02, 0.1]} position={[WING_CENTER, DECK_TOP + 0.125, FACADE - 0.01]} color="#6b4a33" />
      {[-0.28, 0, 0.28].map((x, index) => (
        <Model
          key={x}
          url={`${NATURE}/${index === 1 ? 'flower_yellowB' : 'plant_bushSmall'}.glb`}
          position={[WING_CENTER + x, DECK_TOP + 0.12, FACADE - 0.01]}
          rotation={index}
          height={index === 1 ? 0.14 : 0.15}
        />
      ))}
      <Model url={`${FURNITURE}/pottedPlant.glb`} position={[DOOR_X + 0.47, DECK_TOP, FACADE + 0.16]} height={0.25} />
      <Model
        url={`${FURNITURE}/pottedPlant.glb`}
        position={[DOOR_X - 0.62, DECK_TOP, FACADE + 0.16]}
        rotation={1.5}
        height={0.22}
      />

      {/* Chevalet d'accueil tourné vers le chemin : deux panneaux d'ardoise qui s'appuient l'un sur l'autre */}
      <group position={[0.93, DECK_TOP, 1.06]} rotation-y={1.25}>
        {[-1, 1].map((side) => (
          <group key={side} position={[0, 0, side * 0.045]} rotation-x={-side * 0.15}>
            <Block size={[0.2, 0.3, 0.012]} position={[0, 0.15, 0]} color={DARK_WOOD} />
            <Block size={[0.16, 0.22, 0.004]} position={[0, 0.16, side * 0.008]} color="#2f3a4a" />
            {[0.225, 0.17, 0.125].map((y, index) => (
              <Block
                key={y}
                size={[0.11 - index * 0.02, 0.016, 0.003]}
                position={[0, y, side * 0.011]}
                color={index === 0 ? '#e8791a' : '#f4f1e8'}
              />
            ))}
          </group>
        ))}
      </group>

      {/* Lampadaire au coin de la terrasse */}
      <LampPost position={[DECK_WIDTH / 2 - 0.07, DECK_TOP, DECK_FAR - 0.08]} />
    </group>
  );
}

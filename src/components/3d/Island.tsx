import { ZONE_LAYOUT } from './zoneLayout';
import type { Zone } from '../../types/zone';
import { heightAt, HILL } from './utils/terrain';
import { Agency } from './Agency';
import { BeachSpot } from './BeachSpot';
import { Campfire } from './Campfire';
import { CyberStation } from './CyberStation';
import { Garage } from './Garage';
import { GroundDetails } from './GroundDetails';
import { Jetty } from './Jetty';
import { LampPost } from './LampPost';
import { Lighthouse } from './Lighthouse';
import { Model } from './Model';
import { preloadModels } from './modelCache';
import { Motorcycle } from './Motorcycle';
import { StaticBatch } from './StaticBatch';
import { Surfboard } from './Surfboard';
import { Terrain } from './Terrain';
import { WorkoutArea } from './WorkoutArea';
import { ZoneHitbox } from './ZoneHitbox';

type Vec3 = [number, number, number];

interface IslandProps {
  activeZone: Zone | null;
  onSelectZone: (zone: Zone) => void;
}

interface Decoration {
  url: string;
  x: number;
  z: number;
  height: number;
  rotation?: number;
}

const NATURE = '/models/nature';
const SURVIVAL = '/models/survival';
const FURNITURE = '/models/furniture';

/** Pose un point sur le sol de l'île. */
function onGround(x: number, z: number, lift = 0): Vec3 {
  return [x, heightAt(x, z) + lift, z];
}

/** Décale un point vers l'avant et sur le côté d'une façade orientée selon `facing`. */
function offset(x: number, z: number, facing: number, forward: number, side: number): [number, number] {
  return [
    x + Math.sin(facing) * forward + Math.cos(facing) * side,
    z + Math.cos(facing) * forward - Math.sin(facing) * side,
  ];
}

// --- QG CodaCut -----------------------------------------------------------
const AGENCY: [number, number] = [-2.55, 0.45];
const CODACUT = ZONE_LAYOUT.codacut.facing;

// --- Pôle Perso : garage, plage, ponton et phare -----------------------------
const GARAGE: [number, number] = [2.3, 0.2];
const PERSO = ZONE_LAYOUT.perso.facing;
// La moto est garée sur le seuil en béton devant la porte (voir Garage.tsx : posé 0,02 sous le sol, dessus à +0,037).
const BIKE = offset(...GARAGE, PERSO, 0.95, 0.15);
const BIKE_Y = heightAt(...GARAGE) - 0.02 + 0.037;

/** Un point de l'île donné par son angle (degrés) et sa distance au centre. */
function polar(angle: number, radius: number): [number, number] {
  const radians = (angle * Math.PI) / 180;
  return [Math.cos(radians) * radius, Math.sin(radians) * radius];
}

const JETTY_ANGLE = 62;
const JETTY = polar(JETTY_ANGLE, 4.05);
const LIGHTHOUSE = polar(-20.6, 4.35);
/** La porte du phare regarde le garage. */
const LIGHTHOUSE_FACING = Math.atan2(GARAGE[0] - LIGHTHOUSE[0], GARAGE[1] - LIGHTHOUSE[1]);
const JETTY_ROTATION = ((90 - JETTY_ANGLE) * Math.PI) / 180;
/** Milieu du ponton, pour sa zone cliquable. */
const JETTY_END = polar(JETTY_ANGLE, 5.05);
const CAMPFIRE = polar(52, 3.45);

// Marches de pierre le long du chemin qui grimpe vers le Pôle Études.
const HILL_STEPS: [number, number][] = Array.from({ length: 8 }, (_, index) => [
  0.46 - 0.025 * index,
  -0.42 - 0.152 * index,
]);
const HILL_STEPS_ANGLE = Math.atan2(-0.025, -0.152);

// --- Végétation et rochers ------------------------------------------------
const TREES: Decoration[] = [
  // Pinède de l'ouest, derrière l'agence
  { url: `${NATURE}/tree_pineRoundA.glb`, x: -2.2, z: -1.25, height: 1.25 },
  { url: `${NATURE}/tree_pineRoundB.glb`, x: -3.45, z: -0.95, height: 1.05, rotation: 1 },
  { url: `${NATURE}/tree_pineTallA.glb`, x: -2.9, z: -1.95, height: 1.45, rotation: 2 },
  { url: `${NATURE}/tree_pineRoundC.glb`, x: -1.75, z: -2.2, height: 1.15 },
  { url: `${NATURE}/tree_pineSmallA.glb`, x: -3.7, z: -1.55, height: 0.75 },
  { url: `${NATURE}/tree_pineDefaultA.glb`, x: -1.2, z: -1.0, height: 1.0, rotation: 0.7 },
  { url: `${NATURE}/tree_pineDefaultB.glb`, x: -4.0, z: -0.3, height: 0.9 },
  { url: `${NATURE}/tree_pineTallB.glb`, x: -2.45, z: -2.9, height: 1.3, rotation: 1.3 },
  { url: `${NATURE}/tree_pineRoundD.glb`, x: -3.25, z: -2.2, height: 1.0 },
  { url: `${NATURE}/tree_pineSmallB.glb`, x: -1.3, z: -3.35, height: 0.75, rotation: 2.4 },
  { url: `${NATURE}/tree_pineDefaultA.glb`, x: -2.0, z: -3.35, height: 0.9 },
  // Versant est de la colline
  { url: `${NATURE}/tree_pineRoundA.glb`, x: 2.75, z: -2.0, height: 1.1, rotation: 2.2 },
  { url: `${NATURE}/tree_pineTallA.glb`, x: 3.1, z: -2.5, height: 1.3 },
  { url: `${NATURE}/tree_pineRoundE.glb`, x: 2.4, z: -3.2, height: 1.0, rotation: 0.6 },
  { url: `${NATURE}/tree_pineSmallA.glb`, x: 1.5, z: -0.75, height: 0.7 },
  // Feuillus du centre
  { url: `${NATURE}/tree_detailed.glb`, x: -0.75, z: 0.0, height: 0.95 },
  { url: `${NATURE}/tree_oak.glb`, x: 1.45, z: 1.9, height: 0.95, rotation: 1.4 },
  { url: `${NATURE}/tree_pineRoundB.glb`, x: 1.15, z: -0.1, height: 0.9 },
  { url: `${NATURE}/tree_fat.glb`, x: 2.05, z: -1.45, height: 0.85, rotation: 0.5 },
  { url: `${NATURE}/tree_default.glb`, x: -0.4, z: 1.5, height: 0.8, rotation: 2 },
  { url: `${NATURE}/tree_pineSmallC.glb`, x: -0.25, z: 3.6, height: 0.7 },
  // Palmiers de la plage et de la terrasse
  { url: `${NATURE}/tree_palmDetailedTall.glb`, x: 1.44, z: 3.57, height: 1.45, rotation: 0.4 },
  { url: `${NATURE}/tree_palmBend.glb`, x: 3.5, z: 2.14, height: 1.15, rotation: 2 },
  { url: `${NATURE}/tree_palmDetailedShort.glb`, x: 2.83, z: 3.04, height: 0.95, rotation: 1.2 },
  { url: `${NATURE}/tree_palmTall.glb`, x: -4.5, z: 0.25, height: 1.25, rotation: 3 },
];

const SMALL_PLANTS: Decoration[] = [
  { url: `${NATURE}/plant_bushLarge.glb`, x: -1.45, z: 0.05, height: 0.32 },
  { url: `${NATURE}/plant_bushDetailed.glb`, x: -0.55, z: 1.95, height: 0.26 },
  { url: `${NATURE}/plant_bush.glb`, x: 0.95, z: 1.1, height: 0.2, rotation: 1 },
  { url: `${NATURE}/plant_bushLarge.glb`, x: 1.85, z: -0.75, height: 0.28 },
  { url: `${NATURE}/plant_bushSmall.glb`, x: -2.9, z: 3.2, height: 0.16 },
  { url: `${NATURE}/plant_bushDetailed.glb`, x: 0.95, z: -0.35, height: 0.24, rotation: 2 },
  { url: `${NATURE}/plant_bush.glb`, x: -2.75, z: -0.85, height: 0.22 },
  { url: `${NATURE}/plant_flatTall.glb`, x: 2.3, z: 2.15, height: 0.2 },
  { url: `${NATURE}/plant_flatShort.glb`, x: 3.0, z: 1.25, height: 0.14, rotation: 1 },
  // Fleurs par petits massifs
  { url: `${NATURE}/flower_redA.glb`, x: -1.55, z: 0.75, height: 0.13 },
  { url: `${NATURE}/flower_redB.glb`, x: -1.7, z: 0.63, height: 0.12, rotation: 1 },
  { url: `${NATURE}/flower_yellowA.glb`, x: 0.72, z: 1.55, height: 0.13 },
  { url: `${NATURE}/flower_yellowB.glb`, x: 0.85, z: 1.72, height: 0.12, rotation: 2 },
  { url: `${NATURE}/flower_purpleA.glb`, x: -0.15, z: -0.6, height: 0.13 },
  { url: `${NATURE}/flower_purpleB.glb`, x: -0.3, z: -0.48, height: 0.12, rotation: 1.5 },
  { url: `${NATURE}/flower_redC.glb`, x: 1.35, z: 0.3, height: 0.12 },
  { url: `${NATURE}/flower_yellowC.glb`, x: -2.6, z: -0.5, height: 0.12 },
  { url: `${NATURE}/flower_yellowA.glb`, x: 0.0, z: 2.95, height: 0.12 },
  { url: `${NATURE}/flower_purpleA.glb`, x: 2.0, z: 1.3, height: 0.12 },
  // Herbes, champignons, souches
  { url: `${NATURE}/grass_large.glb`, x: 0.1, z: 2.05, height: 0.14 },
  { url: `${NATURE}/grass_leafsLarge.glb`, x: -1.35, z: -0.6, height: 0.15 },
  { url: `${NATURE}/grass_large.glb`, x: 2.75, z: -0.85, height: 0.14 },
  { url: `${NATURE}/grass_leafs.glb`, x: -2.4, z: 3.3, height: 0.12 },
  { url: `${NATURE}/grass.glb`, x: 0.9, z: 3.15, height: 0.1 },
  { url: `${NATURE}/grass_leafs.glb`, x: 3.6, z: 0.6, height: 0.12, rotation: 1 },
  { url: `${NATURE}/mushroom_redGroup.glb`, x: -2.45, z: -1.6, height: 0.1 },
  { url: `${NATURE}/mushroom_tanGroup.glb`, x: -3.05, z: -1.45, height: 0.09, rotation: 2 },
  { url: `${NATURE}/stump_round.glb`, x: -0.35, z: -1.0, height: 0.12 },
  { url: `${NATURE}/stump_old.glb`, x: -3.5, z: -2.0, height: 0.14, rotation: 1 },
  // Sur la plage : la réserve de bois du feu de camp
  { url: `${NATURE}/log_stack.glb`, x: 1.05, z: 3.02, height: 0.16, rotation: 0.8 },
];

const ROCKS: Decoration[] = [
  // Le cap du phare
  { url: `${NATURE}/stone_largeB.glb`, x: 4.5, z: -1.1, height: 0.3, rotation: 1 },
  { url: `${NATURE}/stone_tallB.glb`, x: 4.45, z: -2.05, height: 0.45 },
  { url: `${NATURE}/stone_largeC.glb`, x: 4.85, z: -1.65, height: 0.28, rotation: 2 },
  { url: `${NATURE}/stone_smallA.glb`, x: 3.95, z: -2.2, height: 0.14 },
  { url: `${NATURE}/stone_smallD.glb`, x: 4.75, z: -1.15, height: 0.13, rotation: 1 },
  { url: `${NATURE}/stone_largeD.glb`, x: 5.15, z: -2.15, height: 0.42, rotation: 0.4 },
  // Au pied de la falaise, les pieds dans l'eau
  { url: `${NATURE}/stone_tallD.glb`, x: 0.9, z: -4.98, height: 0.75, rotation: 0.5 },
  { url: `${NATURE}/stone_largeD.glb`, x: -0.4, z: -4.97, height: 0.5, rotation: 2 },
  { url: `${NATURE}/stone_tallG.glb`, x: 1.95, z: -4.75, height: 0.6 },
  { url: `${NATURE}/stone_largeE.glb`, x: -1.6, z: -4.65, height: 0.3, rotation: 1 },
  { url: `${NATURE}/stone_smallF.glb`, x: 0.25, z: -5.2, height: 0.3 },
  // Rochers de la côte ouest et du sud
  { url: `${NATURE}/stone_largeD.glb`, x: -4.75, z: -0.9, height: 0.38, rotation: 0.8 },
  { url: `${NATURE}/stone_tallB.glb`, x: -4.98, z: -0.42, height: 0.3, rotation: 1.4 },
  { url: `${NATURE}/stone_smallD.glb`, x: -4.55, z: -1.45, height: 0.16, rotation: 2 },
  { url: `${NATURE}/stone_largeD.glb`, x: -3.45, z: -3.75, height: 0.34, rotation: 2.3 },
  { url: `${NATURE}/stone_smallF.glb`, x: -2.95, z: -4.05, height: 0.2, rotation: 0.6 },
  { url: `${NATURE}/stone_smallF.glb`, x: -1.75, z: 4.05, height: 0.15, rotation: 1.5 },
  { url: `${NATURE}/stone_largeB.glb`, x: -4.6, z: 2.6, height: 0.3, rotation: 2.5 },
  { url: `${NATURE}/stone_smallA.glb`, x: -4.3, z: 3.1, height: 0.13 },
];

// Préchargement au chargement du module, hors du rendu : tous les modèles de ce fichier partent en même temps.
preloadModels(
  ...[...TREES, ...SMALL_PLANTS, ...ROCKS].map((item) => item.url),
  `${NATURE}/sign.glb`,
  `${SURVIVAL}/signpost.glb`,
  `${FURNITURE}/bench.glb`,
  `${NATURE}/canoe.glb`,
);

/** L'île complète : sol, décor et zones cliquables. */
export function Island({ activeZone, onSelectZone }: IslandProps) {
  function renderDecorations(items: Decoration[], prefix: string) {
    return items.map((item, index) => (
      <Model
        key={`${prefix}-${index}`}
        url={item.url}
        position={onGround(item.x, item.z, -0.02)}
        rotation={item.rotation ?? 0}
        height={item.height}
      />
    ));
  }

  return (
    <group>
      <Terrain />
      <GroundDetails />
      <StaticBatch>
        {/* QG CodaCut : l'agence et sa terrasse. À côté, l'aire de musculation (simple décor, non cliquable) */}
        <Agency position={onGround(...AGENCY)} rotation={CODACUT} />
        <WorkoutArea position={onGround(-1.05, 2.65, -0.01)} rotation={0.35} />
        <Model url={`${NATURE}/sign.glb`} position={onGround(-0.6, 1.25, -0.02)} rotation={-0.4} height={0.3} />

        {/* Le carrefour au centre de l'île : poteau indicateur, banc et lampadaire */}
        <Model url={`${SURVIVAL}/signpost.glb`} position={onGround(0.72, 0.22, -0.02)} rotation={-0.5} height={0.46} />
        <Model url={`${FURNITURE}/bench.glb`} position={onGround(-0.28, 0.42, -0.01)} rotation={0.95} height={0.17} />
        <LampPost position={onGround(0.02, 0.98, -0.01)} height={0.72} />

        {/* Pôle Études, sur la colline */}
        <CyberStation position={onGround(HILL.x, HILL.z, -0.01)} rotation={ZONE_LAYOUT.etudes.facing} />
        {HILL_STEPS.map(([x, z]) => (
          <mesh key={z} position={onGround(x, z, 0.005)} rotation-y={HILL_STEPS_ANGLE} castShadow receiveShadow>
            <boxGeometry args={[0.42, 0.08, 0.13]} />
            <meshStandardMaterial color="#cfc8b8" roughness={0.95} />
          </mesh>
        ))}

        {/* Pôle Perso : le garage et la moto, la plage, le ponton, le phare sur son cap */}
        <Garage position={onGround(...GARAGE, -0.02)} rotation={PERSO} />
        {/* De trois quarts avant gauche face à la caméra, comme sur la photo : côté béquille visible */}
        <Motorcycle position={[BIKE[0], BIKE_Y, BIKE[1]]} rotation={PERSO + Math.PI + 0.45} scale={0.86} />
        <Surfboard position={onGround(2.56, 2.2, -0.1)} rotation={0.6} lean={0.2} roll={0.12} />
        {/* Le canoë tiré au sec, juste au-dessus de la ligne d'eau */}
        <Model url={`${NATURE}/canoe.glb`} position={onGround(3.49, 2.57, 0.015)} rotation={2.45} height={0.13} />
        <BeachSpot position={onGround(2.96, 2.31)} rotation={-0.7} />
        <Campfire position={onGround(...CAMPFIRE)} />
        <Jetty position={[JETTY[0], 0, JETTY[1]]} rotation={JETTY_ROTATION} />
        <Lighthouse position={onGround(...LIGHTHOUSE, -0.04)} rotation={LIGHTHOUSE_FACING} />

        {renderDecorations(TREES, 'tree')}
        {renderDecorations(SMALL_PLANTS, 'plant')}
        {renderDecorations(ROCKS, 'rock')}
      </StaticBatch>

      {/* Zones cliquables */}
      <ZoneHitbox
        zone="codacut"
        position={onGround(...ZONE_LAYOUT.codacut.center)}
        size={[2.5, 1.7, 3.1]}
        rotation={CODACUT}
        labelHeight={2.0}
        ringRadius={1.85}
        isActive={activeZone === 'codacut'}
        isLabelHidden={activeZone !== null}
        onSelect={onSelectZone}
      />
      <ZoneHitbox
        zone="etudes"
        position={onGround(...ZONE_LAYOUT.etudes.center)}
        size={[2.8, 2.1, 2.0]}
        rotation={ZONE_LAYOUT.etudes.facing}
        labelHeight={2.15}
        ringRadius={1.7}
        isActive={activeZone === 'etudes'}
        isLabelHidden={activeZone !== null}
        onSelect={onSelectZone}
      />
      <ZoneHitbox
        zone="perso"
        position={onGround(...ZONE_LAYOUT.perso.center)}
        size={[1.9, 1.4, 2.2]}
        rotation={PERSO}
        extras={[
          { position: onGround(...LIGHTHOUSE), size: [0.85, 2.2, 0.85] },
          { position: onGround(2.9, 2.55), size: [1.7, 0.9, 1.3], rotation: -0.7 },
          { position: [JETTY_END[0], 0, JETTY_END[1]], size: [1.1, 0.5, 2.3], rotation: JETTY_ROTATION },
        ]}
        labelHeight={1.55}
        ringRadius={1.45}
        isActive={activeZone === 'perso'}
        isLabelHidden={activeZone !== null}
        onSelect={onSelectZone}
      />
    </group>
  );
}

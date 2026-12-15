import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group } from 'three';
import { ambientDelta, ambientTime } from './utils/motion';
import { waveHeight } from './utils/waves';
import { Model } from './Model';
import { preloadModels } from './modelCache';
import { Wake } from './Wake';

const WATER = '/models/water';
const SAIL_BOAT = `${WATER}/boat-sail-a.glb`;
const SPEED_BOAT = `${WATER}/boat-speed-a.glb`;
const SAIL_RADIUS = 7.4;
const SPEED_RADIUS = 9.2;
/** Enfoncement des coques dans l'eau. */
const DRAFT = 0.02;

/** Enfoncement et roulis d'une bouée (en radians). */
const FLOATER_DRAFT = 0.05;
const FLOATER_ROLL = 0.07;

interface Floater {
  url: string;
  x: number;
  z: number;
  height: number;
  rotation: number;
  /** Enfoncement et roulis propres à cet objet, s'il ne flotte pas comme une bouée. */
  draft?: number;
  roll?: number;
}

const FLOATERS: Floater[] = [
  // Près du cap du phare, à l'écart de l'axe de la vue du pôle Perso : plus près de la plage,
  // cette bouée se retrouvait en gros plan devant le garage sur téléphone.
  { url: `${WATER}/buoy-flag.glb`, x: 6.3, z: -0.4, height: 0.45, rotation: 0 },
  { url: `${WATER}/buoy.glb`, x: 4.6, z: 4.3, height: 0.3, rotation: 0 },
  { url: `${WATER}/buoy-flag.glb`, x: -5.4, z: -2.3, height: 0.45, rotation: 1 },
  { url: `${WATER}/buoy.glb`, x: 0.6, z: 6.0, height: 0.3, rotation: 0 },
  { url: `${WATER}/buoy.glb`, x: -3.6, z: 4.9, height: 0.3, rotation: 0 },
  // Une barque, pas un bateau de pêcheur : il n'y en a qu'un autour de l'île, celui qui a une canne (dossier tide).
  // Son plancher n'est qu'à 28 % de sa hauteur (4,8 cm ici) : enfoncée de 5 cm comme une bouée, elle avait
  // le fond sous la surface et l'eau passait par-dessus. Elle flotte donc plus haut, et roule moins.
  { url: `${WATER}/boat-row-small.glb`, x: -6.3, z: 1.8, height: 0.17, rotation: 0.9, draft: 0.02, roll: 0.05 },
];

preloadModels(SAIL_BOAT, SPEED_BOAT, ...FLOATERS.map((floater) => floater.url));

/** Houle sous un bateau en orbite : il se trouve en [rayon, 0, 0] dans un groupe tourné de `turn`. */
function swellUnder(radius: number, turn: number, time: number) {
  return waveHeight(radius * Math.cos(turn), -radius * Math.sin(turn), time);
}

/** Bateaux et bouées qui flottent autour de l'île. Le voilier et la vedette laissent un sillage. */
export function Boats() {
  const sailOrbitRef = useRef<Group>(null);
  const sailBobRef = useRef<Group>(null);
  const speedOrbitRef = useRef<Group>(null);
  const speedBobRef = useRef<Group>(null);
  const floatersRef = useRef<Group>(null);

  // Mutations d'objets 3D dans useFrame : hors du rendu, donc permises (ch. 7).
  useFrame(({ clock }, delta) => {
    const t = ambientTime(clock);
    const sailOrbit = sailOrbitRef.current;
    const speedOrbit = speedOrbitRef.current;
    if (sailOrbit) sailOrbit.rotation.y += ambientDelta(delta) * 0.045;
    if (speedOrbit) speedOrbit.rotation.y -= ambientDelta(delta) * 0.09;
    // Chaque coque suit la houle qui passe sous elle : à hauteur fixe, elle flotterait au-dessus d'un creux
    // (son ombre décollée) puis s'enfoncerait dans la crête suivante.
    if (sailOrbit && sailBobRef.current) {
      sailBobRef.current.position.y = swellUnder(SAIL_RADIUS, sailOrbit.rotation.y, t) - DRAFT;
      sailBobRef.current.rotation.x = Math.sin(t * 0.8) * 0.05;
    }
    if (speedOrbit && speedBobRef.current) {
      const bounce = Math.sin(t * 2.2) * 0.01;
      speedBobRef.current.position.y = swellUnder(SPEED_RADIUS, speedOrbit.rotation.y, t) - DRAFT + bounce;
    }
    floatersRef.current?.children.forEach((floater, index) => {
      const { x, z, draft = FLOATER_DRAFT, roll = FLOATER_ROLL } = FLOATERS[index];
      floater.position.y = waveHeight(x, z, t) - draft;
      floater.rotation.z = Math.sin(t * 0.9 + index) * roll;
    });
  });

  return (
    <group>
      <group ref={sailOrbitRef} rotation-y={0.6}>
        <Wake radius={SAIL_RADIUS} direction={1} length={1.7} spread={0.5} stern={0.42} />
        <group ref={sailBobRef} position={[SAIL_RADIUS, 0, 0]}>
          <Model url={SAIL_BOAT} rotation={Math.PI} height={0.85} />
        </group>
      </group>

      <group ref={speedOrbitRef} rotation-y={2.6}>
        <Wake radius={SPEED_RADIUS} direction={-1} length={3.4} spread={0.95} stern={0.36} />
        <group ref={speedBobRef} position={[SPEED_RADIUS, 0, 0]}>
          <Model url={SPEED_BOAT} height={0.32} />
        </group>
      </group>

      <group ref={floatersRef}>
        {FLOATERS.map((floater, index) => (
          <group key={index} position={[floater.x, 0, floater.z]} rotation-y={floater.rotation}>
            <Model url={floater.url} height={floater.height} />
          </group>
        ))}
      </group>
    </group>
  );
}

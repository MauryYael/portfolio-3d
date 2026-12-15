import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  BufferGeometry,
  Color,
  ConeGeometry,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  RingGeometry,
} from 'three';
import { prefersReducedMotion } from './utils/motion';
import { waveHeight } from './utils/waves';

const BACK = new Color('#5c84a6');
const BELLY = new Color('#e6eef2');

/**
 * Un dauphin en volumes simples, le nez vers +x : corps, rostre, aileron et queue fondus en une seule
 * géométrie (un seul appel de dessin par dauphin). Le ventre est plus clair que le dos.
 */
function createDolphinGeometry() {
  const parts = [
    // Corps : une boule étirée.
    new IcosahedronGeometry(1, 1).scale(0.17, 0.052, 0.046),
    // Rostre, la pointe vers l'avant.
    new ConeGeometry(0.025, 0.062, 5)
      .toNonIndexed()
      .rotateZ(-Math.PI / 2)
      .translate(0.178, -0.008, 0),
    // Aileron dorsal, aplati et couché vers l'arrière.
    new ConeGeometry(0.034, 0.08, 4).toNonIndexed().scale(1, 1, 0.3).rotateZ(0.6).translate(-0.02, 0.066, 0),
    // Nageoire caudale : un cône à plat, la pointe vers le corps.
    new ConeGeometry(0.06, 0.085, 4)
      .toNonIndexed()
      .rotateZ(-Math.PI / 2)
      .scale(1, 0.2, 1)
      .translate(-0.195, 0.004, 0),
  ];
  const positions: number[] = [];
  const colors: number[] = [];
  for (const part of parts) {
    const array = part.attributes.position.array as Float32Array;
    for (let index = 0; index < array.length; index += 3) {
      positions.push(array[index], array[index + 1], array[index + 2]);
      const tint = array[index + 1] < -0.012 ? BELLY : BACK;
      colors.push(tint.r, tint.g, tint.b);
    }
    part.dispose();
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

const DOLPHIN_GEOMETRY = createDolphinGeometry();
// Une légère lueur bleutée : sans elle, la lumière verte renvoyée par l'île teinte le ventre en jaune.
const DOLPHIN_MATERIAL = new MeshStandardMaterial({
  vertexColors: true,
  flatShading: true,
  roughness: 0.5,
  emissive: '#6d8ea8',
  emissiveIntensity: 0.32,
});
// L'anneau d'éclaboussure, couché à plat sur l'eau.
const SPLASH_GEOMETRY = new RingGeometry(0.72, 1, 16).rotateX(-Math.PI / 2);

const JUMP_TIME = 1.3; // durée d'un saut, en secondes
const JUMP_LENGTH = 1.2; // distance parcourue hors de l'eau
const JUMP_HEIGHT = 0.46;
const SPLASH_TIME = 0.9;
// Part du saut jouée sous l'eau, avant la sortie et après le retour : le dauphin n'apparaît pas d'un coup.
const UNDERWATER = 0.14;

interface Jumper {
  /**
   * Endroits du saut, en degrés de part et d'autre du côté de l'île opposé à la caméra : le dauphin saute
   * toujours là où on le voit, derrière l'île, et change d'endroit à chaque cycle.
   */
  offsets: number[];
  /** Distance au centre : entre les routes des deux bateaux, ou au-delà. */
  radius: number;
  /** Un saut toutes les `period` secondes, décalé de `delay`. */
  period: number;
  delay: number;
  /** Sens de nage le long de la côte. */
  direction: 1 | -1;
  size: number;
}

// Valeurs fixes plutôt que Math.random() : le rendu reste pur (ch. 7).
// Les deux premiers nagent ensemble : le second saute une demi-seconde après, un peu en retrait.
const DOLPHINS: Jumper[] = [
  { offsets: [-38, 22, -12, 42, -27, 8], radius: 8.3, period: 8, delay: 0, direction: 1, size: 1.45 },
  { offsets: [-42, 18, -16, 38, -31, 4], radius: 8.6, period: 8, delay: 0.5, direction: 1, size: 1.25 },
  { offsets: [15, -30, 34, -8], radius: 10.9, period: 13, delay: 4.5, direction: -1, size: 1.4 },
];

/** Place et fait vivre un anneau d'éclaboussure : `age` va de 0 (naissance) à 1 (disparu). */
function updateSplash(ring: Mesh, age: number, x: number, z: number, time: number) {
  const alive = age >= 0 && age < 1;
  ring.visible = alive;
  if (!alive) return;
  ring.position.set(x, waveHeight(x, z, time) + 0.03, z);
  ring.scale.setScalar(0.07 + age * 0.3);
  (ring.material as MeshBasicMaterial).opacity = 0.85 * (1 - age) ** 1.5;
}

/** Des dauphins qui sautent au large, chacun avec son éclaboussure à la sortie et au retour dans l'eau. */
export function Dolphins() {
  const groupRef = useRef<Group>(null);
  // Endroit du saut en cours pour chaque dauphin : choisi une fois par cycle, il ne bouge plus ensuite,
  // même si la caméra tourne pendant le saut.
  const spots = useRef(DOLPHINS.map(() => ({ cycle: Number.NaN, angle: 0 })));

  // Mutation des positions dans useFrame, hors du rendu (ch. 7).
  useFrame(({ clock, camera }) => {
    const group = groupRef.current;
    if (!group) return;
    // Animations réduites : plutôt qu'un saut figé en l'air, les dauphins restent sous l'eau.
    group.visible = !prefersReducedMotion();
    if (!group.visible) return;
    const time = clock.elapsedTime;
    // Le côté de l'île opposé à la caméra : c'est là que la mer est la plus visible à l'écran.
    const farSide = Math.atan2(-camera.position.z, -camera.position.x);
    DOLPHINS.forEach((dolphin, index) => {
      const [body, exitSplash, entrySplash] = group.children[index].children as [Group, Mesh, Mesh];
      const shifted = time - dolphin.delay;
      const cycle = Math.floor(shifted / dolphin.period);
      const local = shifted - cycle * dolphin.period;
      const spot = spots.current[index];
      if (spot.cycle !== cycle) {
        const count = dolphin.offsets.length;
        spot.cycle = cycle;
        spot.angle = farSide + (dolphin.offsets[((cycle % count) + count) % count] * Math.PI) / 180;
      }
      const sweep = JUMP_LENGTH / dolphin.radius;
      const startAngle = spot.angle - (dolphin.direction * sweep) / 2;
      const endAngle = startAngle + dolphin.direction * sweep;

      const progress = local / JUMP_TIME - UNDERWATER;
      const jumping = progress >= -UNDERWATER && progress < 1 + UNDERWATER;
      body.visible = jumping;
      if (jumping) {
        const angle = startAngle + dolphin.direction * sweep * progress;
        const x = Math.cos(angle) * dolphin.radius;
        const z = Math.sin(angle) * dolphin.radius;
        // Une parabole : le dauphin sort de l'eau, culmine au milieu du saut, puis replonge.
        const height = JUMP_HEIGHT * 4 * progress * (1 - progress) - 0.07;
        body.position.set(x, waveHeight(x, z, time) + height, z);
        // Le nez suit la trajectoire : vers le haut à la sortie, vers le bas au retour.
        const pitch = Math.atan2(JUMP_HEIGHT * 4 * (1 - 2 * progress), JUMP_LENGTH);
        const heading = Math.atan2(-Math.cos(angle) * dolphin.direction, -Math.sin(angle) * dolphin.direction);
        body.rotation.set(0, heading, pitch);
      }

      updateSplash(
        exitSplash,
        (local - UNDERWATER * JUMP_TIME - 0.03) / SPLASH_TIME,
        Math.cos(startAngle) * dolphin.radius,
        Math.sin(startAngle) * dolphin.radius,
        time,
      );
      updateSplash(
        entrySplash,
        (local - (1 + UNDERWATER) * JUMP_TIME + 0.1) / SPLASH_TIME,
        Math.cos(endAngle) * dolphin.radius,
        Math.sin(endAngle) * dolphin.radius,
        time,
      );
    });
  });

  return (
    <group ref={groupRef}>
      {DOLPHINS.map((dolphin, index) => (
        <group key={index}>
          <group visible={false} scale={dolphin.size}>
            <mesh geometry={DOLPHIN_GEOMETRY} material={DOLPHIN_MATERIAL} castShadow />
          </group>
          <mesh geometry={SPLASH_GEOMETRY} visible={false} renderOrder={1}>
            <meshBasicMaterial color="#ffffff" transparent opacity={0} depthWrite={false} />
          </mesh>
          <mesh geometry={SPLASH_GEOMETRY} visible={false} renderOrder={1}>
            <meshBasicMaterial color="#ffffff" transparent opacity={0} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

import {
  Color,
  ConeGeometry,
  Euler,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
} from 'three';
import { groundKind, heightAt } from './utils/terrain';
import type { GroundKind } from './utils/terrain';

// Petits détails semés sur l'île : touffes d'herbe et fleurs sur la prairie, galets et coquillages sur le sable.
// Chaque famille est un seul maillage instancié : des centaines d'objets pour un seul appel de dessin.

/** Zones laissées nues : [x, z, rayon]. Bâtiments, terrasse, dalles, feu de camp. */
const CLEARINGS: [number, number, number][] = [
  [-2.55, 0.45, 1.25],
  [-3.34, 1.6, 1.5],
  [2.3, 0.2, 1.15],
  [3.35, 0.75, 0.55],
  [0.5, -2.45, 1.8],
  [-1.05, 2.65, 1.0],
  [4.07, -1.53, 0.65],
  [2.12, 2.72, 0.6],
  [3.05, 2.4, 0.5],
  [1.9, 3.6, 0.45],
];

const GRASS_TINTS = ['#84c454', '#93cf5f', '#78b94b', '#a0d96c'];
const FLOWER_TINTS = ['#ffffff', '#ffe27a', '#ffb3c7', '#c9b6ff', '#ffffff'];
const PEBBLE_TINTS = ['#b9b4a8', '#a39d90', '#cfc9bc', '#c9b08a'];
const SHELL_TINTS = ['#fbeee6', '#f6c9c0'];

/** Pseudo-aléatoire déterministe dans [0, 1[ : le semis est le même à chaque rendu (ch. 7). */
function random(index: number, salt: number) {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function isClear(x: number, z: number) {
  return CLEARINGS.every(([cx, cz, radius]) => Math.hypot(x - cx, z - cz) > radius);
}

/** Tire `count` points sur un type de sol, hors des zones bâties. */
function scatter(kind: GroundKind, count: number, salt: number) {
  const points: { x: number; z: number; seed: number }[] = [];
  for (let index = 0; points.length < count && index < count * 40; index += 1) {
    const x = (random(index, salt) * 2 - 1) * 5.3;
    const z = (random(index, salt + 1) * 2 - 1) * 5.3;
    if (groundKind(x, z) === kind && isClear(x, z)) points.push({ x, z, seed: random(index, salt + 2) });
  }
  return points;
}

const matrix = new Matrix4();
const position = new Vector3();
const quaternion = new Quaternion();
const euler = new Euler();
const scale = new Vector3();
const color = new Color();

function place(mesh: InstancedMesh, index: number, tint: string) {
  matrix.compose(position, quaternion.setFromEuler(euler), scale);
  mesh.setMatrixAt(index, matrix);
  mesh.setColorAt(index, color.set(tint));
}

function finish(mesh: InstancedMesh) {
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** Touffes d'herbe : trois brins (des cônes fins) par touffe. */
function createTufts() {
  const BLADES = 3;
  const tufts = scatter('grass', 150, 11);
  const blade = new ConeGeometry(0.02, 0.12, 4).translate(0, 0.06, 0);
  const mesh = new InstancedMesh(
    blade,
    new MeshStandardMaterial({ flatShading: true, roughness: 1 }),
    tufts.length * BLADES,
  );

  tufts.forEach(({ x, z, seed }, tuft) => {
    for (let index = 0; index < BLADES; index += 1) {
      const spin = seed * 6.28 + index * 2.1;
      const bladeX = x + Math.cos(spin) * 0.028;
      const bladeZ = z + Math.sin(spin) * 0.028;
      position.set(bladeX, heightAt(bladeX, bladeZ) - 0.01, bladeZ);
      euler.set(Math.cos(spin) * 0.32, spin, Math.sin(spin) * 0.32);
      const size = 0.55 + random(tuft * BLADES + index, 5) * 0.55;
      scale.set(size, size, size);
      place(mesh, tuft * BLADES + index, GRASS_TINTS[(tuft + index) % GRASS_TINTS.length]);
    }
  });
  return finish(mesh);
}

/** Fleurs des prés : de petits boutons de couleur au ras de l'herbe, par groupes de trois. */
function createFlowers() {
  const PER_PATCH = 3;
  const patches = scatter('grass', 34, 23);
  const bud = new IcosahedronGeometry(0.022, 0);
  const mesh = new InstancedMesh(
    bud,
    new MeshStandardMaterial({ flatShading: true, roughness: 0.8 }),
    patches.length * PER_PATCH,
  );

  patches.forEach(({ x, z, seed }, patch) => {
    const tint = FLOWER_TINTS[Math.floor(seed * FLOWER_TINTS.length)];
    for (let index = 0; index < PER_PATCH; index += 1) {
      const spin = seed * 6.28 + index * 2.3;
      const reach = 0.05 + random(patch * PER_PATCH + index, 7) * 0.06;
      const budX = x + Math.cos(spin) * reach;
      const budZ = z + Math.sin(spin) * reach;
      position.set(budX, heightAt(budX, budZ) + 0.022, budZ);
      euler.set(0, spin, 0);
      const size = 0.75 + random(patch * PER_PATCH + index, 9) * 0.5;
      scale.set(size, size * 0.7, size);
      place(mesh, patch * PER_PATCH + index, tint);
    }
  });
  return finish(mesh);
}

/** Galets et coquillages sur le sable : des cailloux aplatis, quelques-uns clairs près de l'eau. */
function createPebbles() {
  const pebbles = scatter('sand', 90, 37);
  const stone = new IcosahedronGeometry(1, 0);
  const mesh = new InstancedMesh(
    stone,
    new MeshStandardMaterial({ flatShading: true, roughness: 0.95 }),
    pebbles.length,
  );

  pebbles.forEach(({ x, z, seed }, index) => {
    const isShell = index % 6 === 0;
    const size = isShell ? 0.02 : 0.02 + seed * 0.03;
    position.set(x, heightAt(x, z) + size * 0.2, z);
    euler.set(seed * 0.4, seed * 6.28, 0);
    scale.set(size, size * 0.55, size * (0.7 + random(index, 3) * 0.3));
    const tints = isShell ? SHELL_TINTS : PEBBLE_TINTS;
    place(mesh, index, tints[index % tints.length]);
  });
  return finish(mesh);
}

const TUFTS = createTufts();
const FLOWERS = createFlowers();
const PEBBLES = createPebbles();

/** Les petits détails du sol, créés une fois au chargement du module puis simplement montrés. */
export function GroundDetails() {
  return (
    <>
      <primitive object={TUFTS} />
      <primitive object={FLOWERS} />
      <primitive object={PEBBLES} />
    </>
  );
}

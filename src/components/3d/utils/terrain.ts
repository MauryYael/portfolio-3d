import { BufferGeometry, Color, Float32BufferAttribute } from 'three';

// Maquette uniquement : le vrai projet utilisera une île assemblée dans Blender.
// Ce module est pur : mêmes entrées, même géométrie. Aucun composant ici.

/** Rayon moyen du rivage (le contour réel ondule autour de cette valeur). */
export const ISLAND_RADIUS = 5;
export const GRASS_HEIGHT = 0.36;

const SAND_TOP = 0.17;
const SEA_FLOOR = -2.95;
const GRID_RADIUS = 8.7;
const EDGE = 0.24;
const PATH_HALF_WIDTH = 0.22;

type Vec2 = [number, number];
type Point = [number, number, number];

/**
 * Plateau du Pôle Études, à l'arrière de l'île. Le plateau est un rectangle
 * arrondi, aligné sur la dalle du bâtiment (même orientation que la zone).
 */
export const HILL = {
  x: 0.35,
  z: -2.45,
  height: 1.05,
  facing: 0.3,
  offsetX: 0.18,
  offsetZ: 0.02,
  halfWidth: 1.46,
  halfDepth: 1.02,
  fall: 1.2,
};

// Direction de la plage (Pôle Perso), de la falaise (sous le Pôle Études) et du cap du phare.
const BEACH_ANGLE = Math.atan2(2.4, 2.4);
const CLIFF_ANGLE = Math.atan2(HILL.z, HILL.x);
export const CAPE_ANGLE = -0.36;

// Zones à garder plates pour poser les bâtiments.
const PADS: { x: number; z: number; r: number }[] = [
  { x: -2.95, z: 1.05, r: 2.0 },
  { x: 2.45, z: 0.35, r: 1.35 },
  { x: -1.05, z: 2.65, r: 0.95 },
];

// Chemins de terre : segments [départ, arrivée].
const PATHS: [Vec2, Vec2][] = [
  [
    [0.25, 0.55],
    [-1.35, 1.25],
  ],
  [
    [-1.35, 1.25],
    [-2.2, 2.02],
  ],
  [
    [0.25, 0.55],
    [1.75, 0.75],
  ],
  [
    [0.25, 0.55],
    [0.45, -0.75],
  ],
  [
    [0.45, -0.75],
    [0.3, -1.42],
  ],
  [
    [0.25, 0.55],
    [0.75, 2.4],
  ],
  [
    [0.75, 2.4],
    [-0.55, 2.55],
  ],
  [
    [0.75, 2.4],
    [1.9, 3.05],
  ],
];

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function smoothstep(e0: number, e1: number, x: number) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function angleDistance(a: number, b: number) {
  const d = Math.abs(a - b) % (Math.PI * 2);
  return d > Math.PI ? Math.PI * 2 - d : d;
}

function distanceToSegment(px: number, pz: number, [a, b]: [Vec2, Vec2]) {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const t = clamp(((px - a[0]) * dx + (pz - a[1]) * dz) / (dx * dx + dz * dz), 0, 1);
  return Math.hypot(px - (a[0] + t * dx), pz - (a[1] + t * dz));
}

function beachFactor(angle: number) {
  return 1 - smoothstep(0.25, 0.8, angleDistance(angle, BEACH_ANGLE));
}

function cliffFactor(angle: number) {
  return 1 - smoothstep(0.35, 0.9, angleDistance(angle, CLIFF_ANGLE));
}

function capeFactor(angle: number) {
  const d = angleDistance(angle, CAPE_ANGLE) / 0.2;
  return Math.exp(-d * d);
}

/** Rayon de la ligne d'eau pour un angle donné : une crique côté plage, un cap sous le phare. */
function coastRadius(angle: number) {
  return (
    4.72 +
    0.16 * Math.sin(2 * angle + 0.6) +
    0.12 * Math.sin(3 * angle - 1.1) +
    0.07 * Math.sin(5 * angle + 2) -
    0.45 * beachFactor(angle) +
    0.2 * cliffFactor(angle) +
    0.62 * capeFactor(angle)
  );
}

/** Largeur de la bande de sable : large côté plage, étroite ailleurs. */
function sandWidth(angle: number) {
  return 0.42 + 0.85 * beachFactor(angle) + 0.1 * capeFactor(angle);
}

/** Distance (depuis la ligne d'eau) où l'herbe remplace le sable. */
function sandEdge(angle: number) {
  const cliff = cliffFactor(angle);
  return (sandWidth(angle) + 0.14) * (1 - cliff) + 0.04 * cliff;
}

/** Fond marin : un haut-fond clair près du bord, puis le tombant. */
function seabed(u: number) {
  return -(0.16 * u + 0.95 * Math.pow(Math.max(0, u - 0.9), 1.25));
}

/** Profil d'une côte en pente douce. `d` : distance à la ligne d'eau, positive vers l'intérieur. */
function beachProfile(d: number, width: number) {
  if (d < 0) return seabed(-d);
  const sand = SAND_TOP * Math.pow(Math.min(1, d / width), 0.85);
  return sand + (GRASS_HEIGHT - SAND_TOP) * smoothstep(width - 0.05, width + 0.32, d);
}

/** Profil d'une côte à falaise : l'herbe va jusqu'au bord, puis ça tombe dans l'eau. */
function cliffProfile(d: number) {
  if (d > -0.2) return GRASS_HEIGHT - (GRASS_HEIGHT + 0.42) * (1 - smoothstep(-0.2, 0.32, d));
  return -0.42 + seabed(-d - 0.2) * 1.15;
}

/** 1 sur le plateau de la colline, 0 au pied. */
function hillFactor(x: number, z: number) {
  const dx = x - HILL.x;
  const dz = z - HILL.z;
  const cos = Math.cos(HILL.facing);
  const sin = Math.sin(HILL.facing);
  const localX = dx * cos - dz * sin - HILL.offsetX;
  const localZ = dx * sin + dz * cos - HILL.offsetZ;
  const outside = Math.hypot(
    Math.max(Math.abs(localX) - HILL.halfWidth, 0),
    Math.max(Math.abs(localZ) - HILL.halfDepth, 0),
  );
  return 1 - smoothstep(0, HILL.fall, outside);
}

function padMask(x: number, z: number) {
  let mask = 1;
  for (const pad of PADS) {
    mask = Math.min(mask, smoothstep(pad.r * 0.7, pad.r, Math.hypot(x - pad.x, z - pad.z)));
  }
  return mask;
}

export function pathDistance(x: number, z: number) {
  let best = Infinity;
  for (const segment of PATHS) best = Math.min(best, distanceToSegment(x, z, segment));
  return best;
}

/** Hauteur du sol en (x, z). Sert aussi à poser les objets sur l'île. */
export function heightAt(x: number, z: number) {
  const angle = Math.atan2(z, x);
  const d = coastRadius(angle) - Math.hypot(x, z);
  const cliff = cliffFactor(angle);
  const width = sandWidth(angle);

  let h = beachProfile(d, width) * (1 - cliff) + cliffProfile(d) * cliff;

  // La colline s'arrête au bord : c'est elle qui donne sa hauteur à la falaise.
  const hill = hillFactor(x, z);
  h += HILL.height * hill * smoothstep(-0.15, 0.4, d);

  // Relief doux de la prairie, effacé sous les bâtiments, les chemins et le plateau.
  const inland = smoothstep(width + 0.25, width + 1, d) * (1 - cliff) + smoothstep(0.3, 0.9, d) * cliff;
  const flatten = padMask(x, z) * smoothstep(0.05, 0.38, pathDistance(x, z)) * (1 - smoothstep(0.8, 1, hill));
  const noise =
    0.065 * Math.sin(1.7 * x + 0.3) * Math.cos(1.3 * z - 0.4) +
    0.04 * Math.sin(2.9 * z + 1.1 * x) +
    0.025 * Math.sin(4.3 * x - 2.1 * z + 1.7);
  h += noise * inland * flatten;

  // Petites dunes sur le sable sec.
  if (d > 0.12 && d < width) {
    h += 0.016 * Math.sin(3.1 * x + 1.3) * Math.cos(2.7 * z) * smoothstep(0.12, 0.4, d) * (1 - cliff);
  }
  return Math.max(h, SEA_FLOOR);
}

/** Pseudo-aléatoire déterministe : le rendu reste pur (ch. 7). */
function hash(a: number, b: number) {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function pick(palette: Color[], seed: number) {
  return palette[Math.min(palette.length - 1, Math.floor(seed * palette.length))];
}

const GRASS = ['#9bd06a', '#92c862', '#a6d874', '#8fc35c'].map((c) => new Color(c));
const HILL_GRASS = ['#86ba57', '#7fb352', '#8dc05c'].map((c) => new Color(c));
const PATH = ['#d6b07c', '#cfa873', '#dbb785'].map((c) => new Color(c));
const SAND = ['#f2d9a2', '#eed39a', '#f5dfae'].map((c) => new Color(c));
const WET_SAND = new Color('#dcc188');
const ROCK = ['#b9ad9c', '#a99b89', '#c7bcab', '#9d907f'].map((c) => new Color(c));
const LAGOON = new Color('#7fcdbf');
const DEEP = new Color('#4f9fb8');
const ABYSS = new Color('#1f6f96');

/** Couleur d'une face d'après sa position, sa pente (`normalY`) et un tirage stable. */
function faceColor(x: number, y: number, z: number, normalY: number, seed: number) {
  const angle = Math.atan2(z, x);
  const d = coastRadius(angle) - Math.hypot(x, z);
  const steep = normalY < 0.52;

  if (y < -0.015) {
    const depth = -y;
    const color = WET_SAND.clone()
      .lerp(LAGOON, smoothstep(0, 0.3, depth))
      .lerp(DEEP, smoothstep(0.25, 1.3, depth))
      .lerp(ABYSS, smoothstep(1.4, 2.8, depth));
    if (steep && depth < 1.4) color.lerp(pick(ROCK, seed), 0.55 * (1 - depth / 1.4));
    return color.multiplyScalar(0.97 + 0.06 * seed);
  }
  if (steep) return pick(ROCK, seed);
  if (d < sandEdge(angle)) return y < 0.04 ? WET_SAND : pick(SAND, seed);
  if (pathDistance(x, z) < PATH_HALF_WIDTH) return pick(PATH, seed);
  const hill = hillFactor(x, z);
  if (hill > 0.03 && hill < 0.97) return pick(HILL_GRASS, seed);
  return pick(GRASS, seed);
}

/** Champ nul sur la limite entre le sable et l'herbe. */
function sandField(x: number, z: number) {
  const angle = Math.atan2(z, x);
  return coastRadius(angle) - Math.hypot(x, z) - sandEdge(angle);
}

/** Champ nul sur le bord des chemins. */
function pathField(x: number, z: number) {
  return pathDistance(x, z) - PATH_HALF_WIDTH;
}

export type GroundKind = 'water' | 'rock' | 'sand' | 'path' | 'grass';

/** Nature du sol en (x, z) : sert à semer les petits détails (herbes, galets) au bon endroit. */
export function groundKind(x: number, z: number): GroundKind {
  if (heightAt(x, z) < 0.03) return 'water';
  // Pente estimée par différences finies : les falaises restent nues.
  const step = 0.08;
  const slopeX = heightAt(x + step, z) - heightAt(x - step, z);
  const slopeZ = heightAt(x, z + step) - heightAt(x, z - step);
  if (Math.hypot(slopeX, slopeZ) / (2 * step) > 1.1) return 'rock';
  if (sandField(x, z) < 0) return 'sand';
  if (pathField(x, z) < 0.08) return 'path';
  return 'grass';
}

/**
 * Ramène un point sur la ligne où `field` s'annule s'il en est assez proche.
 * Les arêtes du maillage suivent alors la limite : plus de dents de scie.
 */
function snapToLine(point: Vec2, field: (x: number, z: number) => number, reach: number): boolean {
  if (Math.abs(field(point[0], point[1])) > reach) return false;
  const step = 0.02;
  for (let pass = 0; pass < 3; pass++) {
    const [x, z] = point;
    const value = field(x, z);
    const gx = (field(x + step, z) - field(x - step, z)) / (2 * step);
    const gz = (field(x, z + step) - field(x, z - step)) / (2 * step);
    const g2 = gx * gx + gz * gz;
    if (g2 < 1e-6) return false;
    point[0] = x - (value * gx) / g2;
    point[1] = z - (value * gz) / g2;
  }
  return true;
}

/**
 * Construit la géométrie low-poly de l'île : une grille de triangles presque
 * équilatéraux, légèrement décalés, qui couvre la terre puis le fond marin
 * jusque sous le plancher de l'océan (il n'y a donc plus de « jupe » visible).
 * Triangles non indexés : chaque face a sa propre couleur (aspect facetté).
 */
export function createIslandGeometry() {
  const rowStep = (EDGE * Math.sqrt(3)) / 2;
  const rows = Math.ceil(GRID_RADIUS / rowStep);
  const cols = Math.ceil(GRID_RADIUS / EDGE) + 1;
  const stride = 2 * cols + 3;
  const key = (i: number, j: number) => (j + rows) * stride + (i + cols);
  const isOdd = (j: number) => (j & 1) !== 0;

  const points = new Map<number, Point>();
  for (let j = -rows; j <= rows; j++) {
    for (let i = -cols; i <= cols; i++) {
      const baseX = (i + (isOdd(j) ? 0.5 : 0)) * EDGE;
      const baseZ = j * rowStep;
      if (Math.hypot(baseX, baseZ) > GRID_RADIUS) continue;
      const point: Vec2 = [
        baseX + (hash(i, j) - 0.5) * 0.42 * EDGE,
        baseZ + (hash(j + 17.3, i - 5.1) - 0.5) * 0.42 * rowStep,
      ];
      if (!snapToLine(point, sandField, 0.085) && sandField(point[0], point[1]) > 0) {
        snapToLine(point, pathField, 0.085);
      }
      points.set(key(i, j), [point[0], heightAt(point[0], point[1]), point[1]]);
    }
  }

  const positions: number[] = [];
  const colors: number[] = [];

  function pushFace(a: Point | undefined, b: Point | undefined, c: Point | undefined) {
    if (!a || !b || !c) return;
    // Normale de la face : sert à l'orienter vers le ciel et à repérer les pentes raides.
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const vx = c[0] - a[0];
    const vy = c[1] - a[1];
    const vz = c[2] - a[2];
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    const length = Math.hypot(nx, ny, nz);
    if (length < 1e-9) return;
    const [p, q] = ny < 0 ? [c, b] : [b, c];
    const cx = (a[0] + b[0] + c[0]) / 3;
    const cy = (a[1] + b[1] + c[1]) / 3;
    const cz = (a[2] + b[2] + c[2]) / 3;
    const color = faceColor(cx, cy, cz, Math.abs(ny) / length, hash(cx * 10, cz * 10));
    positions.push(...a, ...p, ...q);
    for (let k = 0; k < 3; k++) colors.push(color.r, color.g, color.b);
  }

  for (let j = -rows; j < rows; j++) {
    for (let i = -cols; i < cols; i++) {
      const a = points.get(key(i, j));
      const b = points.get(key(i + 1, j));
      const c = points.get(key(i, j + 1));
      const d = points.get(key(i + 1, j + 1));
      if (isOdd(j)) {
        pushFace(a, b, d);
        pushFace(a, d, c);
      } else {
        pushFace(a, b, c);
        pushFace(b, d, c);
      }
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

/** Rayon du rivage (hauteur 0) pour chaque angle : sert à dessiner l'écume. */
export function shoreRadius(angle: number) {
  let low = 2.5;
  let high = 7;
  for (let k = 0; k < 20; k++) {
    const mid = (low + high) / 2;
    if (heightAt(Math.cos(angle) * mid, Math.sin(angle) * mid) > 0) low = mid;
    else high = mid;
  }
  return high;
}

/**
 * Anneau posé sur le relief, autour d'un point : chaque sommet suit la hauteur du terrain.
 * Sert à entourer une zone survolée sans que la pente ne coupe l'anneau.
 * Les coordonnées sont relatives au centre, lui-même au niveau du sol.
 */
export function createGroundRing(centerX: number, centerZ: number, radius: number, width = 0.09, segments = 96) {
  const baseY = heightAt(centerX, centerZ);
  const positions: number[] = [];
  const indices: number[] = [];

  for (let index = 0; index <= segments; index += 1) {
    const angle = (index / segments) * Math.PI * 2;
    for (const distance of [radius - width, radius]) {
      const x = Math.cos(angle) * distance;
      const z = Math.sin(angle) * distance;
      // Jamais sous la surface de l'eau : l'anneau flotte au ras des vagues s'il dépasse la plage.
      const ground = Math.max(heightAt(centerX + x, centerZ + z), 0.02);
      positions.push(x, ground - baseY + 0.06, z);
    }
  }
  for (let index = 0; index < segments; index += 1) {
    const corner = index * 2;
    indices.push(corner, corner + 2, corner + 1, corner + 1, corner + 2, corner + 3);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  return geometry;
}

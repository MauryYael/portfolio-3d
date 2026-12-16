import { useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import {
  BackSide,
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
} from 'three';
import type { Object3D, Side, Texture } from 'three';

type SolidMesh = Mesh<BufferGeometry, MeshStandardMaterial>;

interface Family {
  side: Side;
  map: Texture | null;
  positions: number[];
  normals: number[];
  colors: number[];
  uvs: number[];
}

function isMergeable(object: Object3D): object is SolidMesh {
  if (!(object instanceof Mesh) || object instanceof InstancedMesh) return false;
  const material: unknown = object.material;
  if (!(material instanceof MeshStandardMaterial)) return false;
  const glows = material.emissiveIntensity > 0 && material.emissive.getHex() !== 0;
  const hasOwnTexture = material.map !== null && typeof material.userData.atlas !== 'string';
  return !glows && !hasOwnTexture && !material.vertexColors && !material.transparent && material.side !== BackSide;
}

function collect(object: Object3D, found: SolidMesh[]) {
  if (object.userData.dynamic || !object.visible) return;
  if (isMergeable(object)) found.push(object);
  for (const child of object.children) collect(child, found);
}

function familyOf(families: Map<string, Family>, material: MeshStandardMaterial) {
  const key = `${material.side}|${material.map ? String(material.userData.atlas) : ''}`;
  let family = families.get(key);
  if (!family) {
    family = { side: material.side, map: material.map, positions: [], normals: [], colors: [], uvs: [] };
    families.set(key, family);
  }
  return family;
}

function buildMesh({ side, map, positions, normals, colors, uvs }: Family) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  if (map) geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));

  const material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0, side, map });
  const mesh = new Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.dynamic = true;
  return mesh;
}

function mergeStaticMeshes(root: Group) {
  root.updateWorldMatrix(true, true);
  const toRoot = new Matrix4().copy(root.matrixWorld).invert();
  const matrix = new Matrix4();
  const sources: SolidMesh[] = [];
  collect(root, sources);

  const families = new Map<string, Family>();
  for (const mesh of sources) {
    const family = familyOf(families, mesh.material);
    const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    geometry.applyMatrix4(matrix.multiplyMatrices(toRoot, mesh.matrixWorld));
    const mirrored = matrix.determinant() < 0;
    const recomputed = mesh.material.flatShading || !geometry.attributes.normal;
    if (recomputed) geometry.computeVertexNormals();
    const outward = mirrored && recomputed ? -1 : 1;

    const { position, normal, uv } = geometry.attributes;
    const { r, g, b } = mesh.material.color;
    for (let step = 0; step < position.count; step += 1) {
      const corner = step % 3;
      const index = mirrored && corner !== 0 ? step - corner + (3 - corner) : step;
      family.positions.push(position.getX(index), position.getY(index), position.getZ(index));
      family.normals.push(normal.getX(index) * outward, normal.getY(index) * outward, normal.getZ(index) * outward);
      family.colors.push(r, g, b);
      if (family.map) family.uvs.push(uv ? uv.getX(index) : 0, uv ? uv.getY(index) : 0);
    }
    geometry.dispose();
  }

  return { merged: [...families.values()].map(buildMesh), sources };
}

export function StaticBatch({ children }: { children: ReactNode }) {
  const rootRef = useRef<Group>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const { merged, sources } = mergeStaticMeshes(root);
    for (const mesh of sources) mesh.visible = false;
    root.add(...merged);

    return () => {
      for (const mesh of merged) {
        root.remove(mesh);
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      for (const mesh of sources) mesh.visible = true;
    };
  }, []);

  return <group ref={rootRef}>{children}</group>;
}

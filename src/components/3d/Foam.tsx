import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferGeometry, DoubleSide, Float32BufferAttribute, Group, MeshBasicMaterial } from 'three';
import { ambientTime } from './utils/motion';
import { shoreRadius } from './utils/terrain';

const SEGMENTS = 180;

/** Anneau d'écume qui suit la forme du rivage, entre deux distances à la ligne d'eau. */
function createFoamGeometry(inner: number, outer: number) {
  const shore = Array.from({ length: SEGMENTS + 1 }, (_, j) => shoreRadius((j / SEGMENTS) * Math.PI * 2));
  const positions: number[] = [];
  for (let j = 0; j < SEGMENTS; j++) {
    const a0 = (j / SEGMENTS) * Math.PI * 2;
    const a1 = ((j + 1) / SEGMENTS) * Math.PI * 2;
    const point = (angle: number, radius: number) => [Math.cos(angle) * radius, 0, Math.sin(angle) * radius];
    const i0 = point(a0, shore[j] + inner);
    const o0 = point(a0, shore[j] + outer);
    const i1 = point(a1, shore[j + 1] + inner);
    const o1 = point(a1, shore[j + 1] + outer);
    positions.push(...i0, ...i1, ...o0, ...o0, ...i1, ...o1);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  return geometry;
}

/** L'écume : un liseré au bord de l'eau et deux rides plus au large, qui respirent avec la houle. */
export function Foam() {
  const edgeRef = useRef<Group>(null);
  const edgeMaterialRef = useRef<MeshBasicMaterial>(null);
  const nearMaterialRef = useRef<MeshBasicMaterial>(null);
  const farMaterialRef = useRef<MeshBasicMaterial>(null);
  const edge = useMemo(() => createFoamGeometry(-0.05, 0.09), []);
  const near = useMemo(() => createFoamGeometry(0.3, 0.38), []);
  const far = useMemo(() => createFoamGeometry(0.68, 0.74), []);

  useFrame(({ clock }) => {
    const t = ambientTime(clock);
    // Le liseré avance et recule de quelques centimètres sur le sable.
    if (edgeRef.current) edgeRef.current.scale.setScalar(1 + 0.006 * Math.sin(t * 1.2));
    if (edgeMaterialRef.current) edgeMaterialRef.current.opacity = 0.7 + 0.12 * Math.sin(t * 1.2);
    if (nearMaterialRef.current) nearMaterialRef.current.opacity = 0.22 + 0.14 * Math.sin(t * 1.2 - 1.4);
    if (farMaterialRef.current) farMaterialRef.current.opacity = 0.1 + 0.08 * Math.sin(t * 1.2 - 2.8);
  });

  return (
    <group position={[0, 0.045, 0]}>
      <group ref={edgeRef}>
        <mesh geometry={edge}>
          <meshBasicMaterial ref={edgeMaterialRef} color="#ffffff" transparent depthWrite={false} side={DoubleSide} />
        </mesh>
      </group>
      <mesh geometry={near}>
        <meshBasicMaterial ref={nearMaterialRef} color="#ffffff" transparent depthWrite={false} side={DoubleSide} />
      </mesh>
      <mesh geometry={far}>
        <meshBasicMaterial ref={farMaterialRef} color="#ffffff" transparent depthWrite={false} side={DoubleSide} />
      </mesh>
    </group>
  );
}

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  MathUtils,
  MeshStandardMaterial,
} from 'three';
import { ambientDelta, ambientTime } from './utils/motion';

/** Une boule de nuage : [x, y, z, rayon]. */
type Puff = [number, number, number, number];

interface CloudData {
  /** Position autour de l'île : angle en degrés, distance au centre, altitude. */
  angle: number;
  radius: number;
  height: number;
  scale: number;
  shape: BufferGeometry;
}

/**
 * Soude les boules d'un nuage en une seule géométrie : un nuage = un seul appel de dessin.
 * Boules aplaties : le nuage s'étale au lieu de ressembler à un rocher.
 */
function createCloudGeometry(puffs: Puff[]) {
  const positions: number[] = [];
  for (const [x, y, z, radius] of puffs) {
    const puff = new IcosahedronGeometry(1, 1).scale(radius, radius * 0.7, radius * 0.82).translate(x, y, z);
    positions.push(...(puff.attributes.position.array as Float32Array));
    puff.dispose();
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

// Trois silhouettes, du gros cumulus au petit nuage.
const LARGE = createCloudGeometry([
  [0, 0, 0, 0.62],
  [0.62, -0.06, 0.08, 0.46],
  [-0.6, -0.08, -0.05, 0.44],
  [0.2, 0.22, -0.1, 0.4],
  [-1.08, -0.15, 0.05, 0.28],
  [1.1, -0.13, 0, 0.3],
]);
const MEDIUM = createCloudGeometry([
  [0, 0, 0, 0.55],
  [0.52, -0.05, 0.1, 0.42],
  [-0.5, -0.06, 0, 0.4],
  [0.05, 0.24, 0, 0.34],
  [0.95, -0.12, 0, 0.26],
]);
const SMALL = createCloudGeometry([
  [0, 0, 0, 0.5],
  [0.5, -0.05, 0, 0.36],
  [-0.46, -0.04, 0.08, 0.34],
]);

// Valeurs fixes plutôt que Math.random() : le rendu reste pur (ch. 7).
// Couronne proche : des nuages qui passent derrière les pôles sans jamais les cacher.
const NEAR: CloudData[] = [
  { angle: 250, radius: 11.5, height: 3.4, scale: 1.05, shape: LARGE },
  { angle: 40, radius: 12.5, height: 4, scale: 1.25, shape: MEDIUM },
  { angle: 140, radius: 10.8, height: 3.1, scale: 0.85, shape: SMALL },
  { angle: 320, radius: 13, height: 4.4, scale: 1.1, shape: LARGE },
  { angle: 190, radius: 13.6, height: 4.8, scale: 1.35, shape: MEDIUM },
  { angle: 95, radius: 12, height: 3.6, scale: 0.9, shape: SMALL },
];
// Couronne lointaine : de gros nuages que la brume pâlit, pour donner de la profondeur.
const FAR: CloudData[] = [
  { angle: 20, radius: 30, height: 4.2, scale: 3.2, shape: LARGE },
  { angle: 75, radius: 36, height: 5.4, scale: 3.8, shape: MEDIUM },
  { angle: 130, radius: 28, height: 3.8, scale: 2.8, shape: SMALL },
  { angle: 185, radius: 34, height: 5, scale: 3.6, shape: LARGE },
  { angle: 245, radius: 38, height: 5.6, scale: 4, shape: MEDIUM },
  { angle: 300, radius: 31, height: 4.4, scale: 3.3, shape: LARGE },
];

// Un seul matériau pour tous les nuages. L'émissif bleuté garde le dessous clair, sans ombre grise.
const CLOUD_MATERIAL = new MeshStandardMaterial({
  color: '#ffffff',
  emissive: '#d6e9f5',
  emissiveIntensity: 0.5,
  flatShading: true,
  roughness: 1,
});

function cloudPosition({ angle, radius, height }: CloudData): [number, number, number] {
  const radians = (angle * Math.PI) / 180;
  return [Math.sin(radians) * radius, height, Math.cos(radians) * radius];
}

function Cloud({ data }: { data: CloudData }) {
  return (
    <mesh
      geometry={data.shape}
      material={CLOUD_MATERIAL}
      position={cloudPosition(data)}
      rotation-y={(data.angle * Math.PI) / 180}
      scale={data.scale}
    />
  );
}

/** Nuages low-poly : deux couronnes qui tournent lentement autour de l'île, à des vitesses différentes. */
export function Clouds() {
  const nearRef = useRef<Group>(null);
  const farRef = useRef<Group>(null);

  useFrame(({ clock, camera }, delta) => {
    const near = nearRef.current;
    if (near) {
      near.rotation.y += ambientDelta(delta) * 0.012;
      // Sur un écran étroit (téléphone, tablette, fenêtre 4:3), la caméra recule jusqu'à la couronne proche, voire
      // au-delà : un nuage placé de son côté boucherait la vue du pôle ou se dessinerait devant la plage.
      // Dès qu'elle approche de la couronne, les nuages de son côté se dissipent, le temps de passer.
      const cameraAngle = Math.atan2(camera.position.x, camera.position.z);
      const farCamera = MathUtils.smoothstep(Math.hypot(camera.position.x, camera.position.z), 8.5, 10);
      near.children.forEach((cloud, index) => {
        const data = NEAR[index];
        cloud.position.y = data.height + Math.sin(ambientTime(clock) * 0.5 + index) * 0.12;
        const facing = Math.cos((data.angle * Math.PI) / 180 + near.rotation.y - cameraAngle);
        cloud.scale.setScalar(data.scale * (1 - farCamera * MathUtils.smoothstep(facing, 0.5, 0.82)));
      });
    }
    if (farRef.current) farRef.current.rotation.y -= ambientDelta(delta) * 0.004;
  });

  return (
    <>
      <group ref={nearRef}>
        {NEAR.map((cloud) => (
          <Cloud key={cloud.angle} data={cloud} />
        ))}
      </group>
      <group ref={farRef}>
        {FAR.map((cloud) => (
          <Cloud key={cloud.angle} data={cloud} />
        ))}
      </group>
    </>
  );
}

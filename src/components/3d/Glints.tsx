import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { DoubleSide, InstancedMesh, Object3D, Shape, ShapeGeometry } from 'three';
import { ambientTime } from './utils/motion';
import { waveHeight } from './utils/waves';

const COUNT = 60;

/** Pseudo-aléatoire déterministe dans [0, 1[ : les éclats sont aux mêmes endroits à chaque rendu (ch. 7). */
function random(index: number, salt: number) {
  const value = Math.sin(index * 91.7 + salt * 47.3) * 43758.5453;
  return value - Math.floor(value);
}

/** Une étoile à quatre branches, couchée à plat sur l'eau. */
function createGlintGeometry() {
  const star = new Shape();
  for (let point = 0; point < 8; point += 1) {
    const angle = (point / 8) * Math.PI * 2;
    const reach = point % 2 === 0 ? 1 : 0.22;
    if (point === 0) star.moveTo(Math.cos(angle) * reach, Math.sin(angle) * reach);
    else star.lineTo(Math.cos(angle) * reach, Math.sin(angle) * reach);
  }
  star.closePath();
  return new ShapeGeometry(star).rotateX(-Math.PI / 2);
}

const GLINT_GEOMETRY = createGlintGeometry();

// Semis fixe en couronne autour de l'île : position, taille, rythme et décalage de chaque éclat.
const GLINTS = Array.from({ length: COUNT }, (_, index) => {
  const angle = random(index, 1) * Math.PI * 2;
  const distance = 6.4 + random(index, 2) * 11;
  return {
    x: Math.cos(angle) * distance,
    z: Math.sin(angle) * distance,
    size: 0.09 + random(index, 3) * 0.1,
    speed: 0.7 + random(index, 4) * 0.9,
    phase: random(index, 5) * Math.PI * 2,
    spin: random(index, 6) * Math.PI,
  };
});

const dummy = new Object3D();

/** Éclats de soleil sur la mer : de petites étoiles blanches qui s'allument et s'éteignent sur les vagues. */
export function Glints() {
  const meshRef = useRef<InstancedMesh>(null);

  // Mutation des matrices d'instances dans useFrame, hors du rendu (ch. 7).
  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const time = ambientTime(clock);
    GLINTS.forEach((glint, index) => {
      // L'éclat ne brille qu'un court instant de son cycle, puis disparaît.
      const pulse = Math.max(0, Math.sin(time * glint.speed + glint.phase));
      dummy.position.set(glint.x, waveHeight(glint.x, glint.z, time) + 0.035, glint.z);
      dummy.rotation.set(0, glint.spin, 0);
      dummy.scale.setScalar(glint.size * pulse ** 3);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[GLINT_GEOMETRY, undefined, COUNT]} renderOrder={1} frustumCulled={false}>
      <meshBasicMaterial color="#ffffff" transparent opacity={0.9} depthWrite={false} side={DoubleSide} />
    </instancedMesh>
  );
}

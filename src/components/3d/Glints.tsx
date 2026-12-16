import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { DoubleSide, InstancedMesh, Object3D, Shape, ShapeGeometry } from 'three';
import { ambientTime } from './utils/motion';
import { waveHeight } from './utils/waves';

const COUNT = 60;

function random(index: number, salt: number) {
  const value = Math.sin(index * 91.7 + salt * 47.3) * 43758.5453;
  return value - Math.floor(value);
}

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

export function Glints() {
  const meshRef = useRef<InstancedMesh>(null);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const time = ambientTime(clock);
    GLINTS.forEach((glint, index) => {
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

import { useMemo } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import { createIslandGeometry } from './utils/terrain';

export function Terrain() {
  const geometry = useMemo(() => createIslandGeometry(), []);

  function handleBlock(event: ThreeEvent<PointerEvent | MouseEvent>) {
    event.stopPropagation();
  }

  return (
    <mesh geometry={geometry} castShadow receiveShadow onClick={handleBlock} onPointerOver={handleBlock}>
      <meshStandardMaterial vertexColors flatShading roughness={0.95} />
    </mesh>
  );
}

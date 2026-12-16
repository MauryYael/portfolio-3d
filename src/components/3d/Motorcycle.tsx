import { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { Mesh } from 'three';
import { preloadModels } from './modelCache';

type Vec3 = [number, number, number];

interface MotorcycleProps {
  position: Vec3;
  rotation: number;
  scale?: number;
}

const URL = '/models/moto/moto-fidele.glb';
preloadModels(URL);

export function Motorcycle({ position, rotation, scale = 1 }: MotorcycleProps) {
  const { scene } = useGLTF(URL);

  const object = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      child.castShadow = true;
      child.receiveShadow = true;
    });
    return clone;
  }, [scene]);

  return <primitive object={object} position={position} rotation-y={rotation} scale={scale} />;
}

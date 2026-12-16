import { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { Box3, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { isPreloaded, sharedKitTexture } from './modelCache';

type Vec3 = [number, number, number];

const RECOLOR: Record<string, string> = {
  grass: '#7fc35a',
  leafsGreen: '#6dbb55',
  leafsDark: '#3f9a5b',
  stone: '#bfb9ac',
  stoneDark: '#9c968a',
  _defaultMat: '#bdb6a8',
};

interface ModelProps {
  url: string;
  position?: Vec3;
  rotation?: number;
  height: number;
  castShadow?: boolean;
}

export function Model({ url, position = [0, 0, 0], rotation = 0, height, castShadow = true }: ModelProps) {
  const { scene } = useGLTF(url);

  useEffect(() => {
    if (import.meta.env.DEV && !isPreloaded(url)) console.warn(`Modèle non préchargé (voir modelCache.ts) : ${url}`);
  }, [url]);

  const { object, scale } = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      child.castShadow = castShadow;
      child.receiveShadow = true;
      const material = (child.material as MeshStandardMaterial).clone();
      material.metalness = 0;
      material.roughness = 0.85;
      if (material.name in RECOLOR) material.color.set(RECOLOR[material.name]);
      if (material.map) {
        const kit = url.slice(0, url.lastIndexOf('/'));
        material.map = sharedKitTexture(kit, material.map);
        material.userData.atlas = kit;
      }
      child.material = material;
    });
    const size = new Box3().setFromObject(clone).getSize(new Vector3());
    return { object: clone, scale: height / Math.max(size.y, 0.001) };
  }, [scene, url, height, castShadow]);

  return <primitive object={object} position={position} rotation-y={rotation} scale={scale} />;
}

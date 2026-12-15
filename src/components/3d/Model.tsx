import { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { Box3, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { isPreloaded, sharedKitTexture } from './modelCache';

type Vec3 = [number, number, number];

// La palette Kenney tire sur le turquoise : on la réchauffe pour coller au style de la référence.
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
  /** Hauteur voulue dans la scène : l'échelle se calcule à partir du modèle. */
  height: number;
  castShadow?: boolean;
}

/**
 * Place un modèle .glb Kenney sur l'île (maquette uniquement).
 * useGLTF est un custom hook de Drei : appelé au top level, comme tout hook (ch. 7 et 8).
 */
export function Model({ url, position = [0, 0, 0], rotation = 0, height, castShadow = true }: ModelProps) {
  const { scene } = useGLTF(url);

  // Développement : un modèle oublié dans preloadModels ne part qu'au dernier moment et retarde l'île.
  useEffect(() => {
    if (import.meta.env.DEV && !isPreloaded(url)) console.warn(`Modèle non préchargé (voir modelCache.ts) : ${url}`);
  }, [url]);

  // Valeur dérivée : un clone préparé une fois par modèle.
  // Les mutations portent sur des objets créés ici même : le rendu reste pur (ch. 7).
  const { object, scale } = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      child.castShadow = castShadow;
      child.receiveShadow = true;
      // Kenney exporte certains matériaux en « métal » : sans reflets, ils paraîtraient noirs.
      const material = (child.material as MeshStandardMaterial).clone();
      material.metalness = 0;
      material.roughness = 0.85;
      if (material.name in RECOLOR) material.color.set(RECOLOR[material.name]);
      // Les modèles d'un même dossier partagent une seule image de couleurs : une seule copie pour tout le kit,
      // et <StaticBatch> les regroupe.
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

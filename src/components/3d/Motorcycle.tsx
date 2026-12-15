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

// Modèle low poly « fidèle » construit par propositions/moto/moto.js, exporté par `npm run moto`.
// 2 588 triangles, 1 unité de long, roues de 0,32. Un matériau par couleur, facettes dans les normales.
const URL = '/models/moto/moto-fidele.glb';
preloadModels(URL);

/**
 * La moto verte de Yaël, posée sur sa béquille (côté -z), roue avant braquée.
 * L'avant pointe vers +x, l'origine est au sol entre les deux roues.
 */
export function Motorcycle({ position, rotation, scale = 1 }: MotorcycleProps) {
  const { scene } = useGLTF(URL);

  // Un clone par moto affichée ; le glTF ne garde pas les réglages d'ombre.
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

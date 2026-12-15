import { useMemo } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import { createIslandGeometry } from './utils/terrain';

/**
 * Le sol de l'île (maquette : généré par code, le vrai projet le fera dans Blender).
 * Les objets 3D laissent passer les clics par défaut : l'île les bloque
 * pour qu'on ne puisse pas cliquer sur une zone cachée derrière elle.
 */
export function Terrain() {
  // Valeur coûteuse dérivée d'aucune prop : calculée une seule fois.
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

import type { Texture } from 'three';

type Vec3 = [number, number, number];

interface GlowScreenProps {
  position: Vec3;
  rotation?: number;
  width: number;
  height: number;
  texture: Texture;
  /** Hauteur d'un pied : 0 pour un écran fixé au mur. */
  poleHeight?: number;
}

/** Écran lumineux encadré, au mur ou sur pied. */
export function GlowScreen({ position, rotation = 0, width, height, texture, poleHeight = 0 }: GlowScreenProps) {
  const centerY = poleHeight + height / 2;

  return (
    <group position={position} rotation-y={rotation}>
      {poleHeight > 0 && (
        <mesh position={[0, poleHeight / 2, -0.02]} castShadow>
          <cylinderGeometry args={[0.014, 0.018, poleHeight, 6]} />
          <meshStandardMaterial color="#5d6470" roughness={0.6} />
        </mesh>
      )}
      <mesh position={[0, centerY, -0.012]} castShadow>
        <boxGeometry args={[width + 0.04, height + 0.04, 0.03]} />
        <meshStandardMaterial color="#2b3038" roughness={0.6} />
      </mesh>
      {/* Capot arrière : l'écran reste lisible de dos */}
      <mesh position={[0, centerY, -0.034]}>
        <boxGeometry args={[width * 0.7, height * 0.6, 0.02]} />
        <meshStandardMaterial color="#6a7385" roughness={0.6} />
      </mesh>
      <mesh position={[0, centerY, 0.004]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial map={texture} emissiveMap={texture} emissive="#ffffff" emissiveIntensity={0.9} />
      </mesh>
    </group>
  );
}

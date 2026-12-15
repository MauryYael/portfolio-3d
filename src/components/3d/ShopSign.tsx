import { useTexture } from '@react-three/drei';
import { SRGBColorSpace } from 'three';
import { Tube } from './Tube';

type Vec3 = [number, number, number];

interface ShopSignProps {
  /** Centre du panneau. */
  position: Vec3;
  rotation: number;
  /** Largeur du panneau : la hauteur suit les proportions du logo. */
  width?: number;
  /** Hauteur des pieds sous le panneau, pour le poser sur un toit. 0 : pas de pieds. */
  legs?: number;
  /** Le logo est aussi affiché au dos : l'enseigne se lit des deux côtés de l'île. */
  doubleSided?: boolean;
}

const SIGN_TEXTURE = '/brand/codacut-sign.webp';
const BLUE = '#0270e1';
const STEEL = '#4b5361';

/**
 * L'enseigne du QG : le vrai logo CodaCut sur un panneau blanc cerclé de bleu,
 * porté par deux pieds quand il est posé sur un toit.
 * useTexture est un custom hook de Drei : il suspend le rendu pendant le chargement de l'image.
 */
export function ShopSign({ position, rotation, width = 1.12, legs = 0, doubleSided = false }: ShopSignProps) {
  const texture = useTexture(SIGN_TEXTURE, (loaded) => {
    loaded.colorSpace = SRGBColorSpace;
    loaded.anisotropy = 8;
  });
  const height = width * 0.348;
  const foot = -height / 2 - legs;

  return (
    <group position={position} rotation-y={rotation}>
      <mesh castShadow>
        <boxGeometry args={[width, height, 0.045]} />
        <meshStandardMaterial color={BLUE} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.0235]}>
        <planeGeometry args={[width - 0.06, height - 0.06]} />
        <meshStandardMaterial map={texture} roughness={0.55} />
      </mesh>
      {doubleSided && (
        <mesh position={[0, 0, -0.0235]} rotation-y={Math.PI}>
          <planeGeometry args={[width - 0.06, height - 0.06]} />
          <meshStandardMaterial map={texture} roughness={0.55} />
        </mesh>
      )}
      {legs > 0 &&
        [-1, 1].map((side) => (
          <group key={side}>
            <Tube
              from={[side * width * 0.36, foot, 0]}
              to={[side * width * 0.36, -height / 2 + 0.01, 0]}
              radius={0.018}
              color={STEEL}
            />
            <mesh position={[side * width * 0.36, foot + 0.012, 0]} castShadow>
              <boxGeometry args={[0.08, 0.024, 0.2]} />
              <meshStandardMaterial color={STEEL} roughness={0.7} />
            </mesh>
          </group>
        ))}
    </group>
  );
}

useTexture.preload(SIGN_TEXTURE);

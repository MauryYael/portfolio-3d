import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, ConeGeometry, DoubleSide, Float32BufferAttribute, Group } from 'three';
import { ambientDelta } from './utils/motion';

type Vec3 = [number, number, number];

interface LighthouseProps {
  position: Vec3;
  /** Orientation : la porte regarde vers +z quand la rotation vaut 0. */
  rotation?: number;
}

const RED = '#dc4335';
const WHITE = '#fbf6ee';
const STONE = '#a8a294';
const IRON = '#3b3f4a';

const BASE_HEIGHT = 0.26;
const BANDS = 5;
const BAND_HEIGHT = 0.27;
const BOTTOM_RADIUS = 0.34;
const TOP_RADIUS = 0.215;
const TOWER_TOP = BASE_HEIGHT + BANDS * BAND_HEIGHT;
const GALLERY_RADIUS = 0.32;
const LANTERN_BASE = TOWER_TOP + 0.045;
const GLASS_HEIGHT = 0.24;
const ROOF_BASE = LANTERN_BASE + 0.05 + GLASS_HEIGHT;
const RAIL_POSTS = 12;
const MULLIONS = 8;

const BEAM_LENGTH = 2;

/**
 * Le cône d'un faisceau : sa couleur passe du blanc (à la lampe) au noir (au bout).
 * En mélange additif, le noir n'ajoute rien : le faisceau s'éteint progressivement.
 */
function createBeamGeometry() {
  const geometry = new ConeGeometry(0.24, BEAM_LENGTH, 16, 6, true);
  const position = geometry.attributes.position;
  const colors: number[] = [];
  for (let index = 0; index < position.count; index += 1) {
    // 1 à la pointe (côté lampe), 0 à la base.
    const strength = (position.getY(index) + BEAM_LENGTH / 2) / BEAM_LENGTH;
    const value = strength ** 1.6;
    colors.push(value, value, value);
  }
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  return geometry;
}

const BEAM_GEOMETRY = createBeamGeometry();

/** Rayon de la tour à une hauteur donnée : elle s'affine vers le haut. */
function towerRadius(y: number) {
  const t = (y - BASE_HEIGHT) / (BANDS * BAND_HEIGHT);
  return BOTTOM_RADIUS + (TOP_RADIUS - BOTTOM_RADIUS) * t;
}

// Petites fenêtres : [hauteur, angle autour de la tour].
const WINDOWS: [number, number][] = [
  [BASE_HEIGHT + BAND_HEIGHT * 1.5, 0],
  [BASE_HEIGHT + BAND_HEIGHT * 2.5, 2.3],
  [BASE_HEIGHT + BAND_HEIGHT * 3.5, -1.9],
];

/** Phare rouge et blanc : socle de pierre, galerie à rambarde, lanterne vitrée et faisceau tournant. */
export function Lighthouse({ position, rotation = 0 }: LighthouseProps) {
  const beamRef = useRef<Group>(null);

  // Animation image par image : on mute l'objet 3D via la ref, hors du rendu (ch. 7).
  useFrame((_, delta) => {
    if (beamRef.current) beamRef.current.rotation.y += ambientDelta(delta) * 0.7;
  });

  return (
    <group position={position} rotation-y={rotation}>
      {/* Socle de pierre à huit pans, et les marches devant la porte */}
      <mesh position={[0, BASE_HEIGHT / 2 - 0.06, 0]} rotation-y={Math.PI / 8} castShadow receiveShadow>
        <cylinderGeometry args={[0.45, 0.54, BASE_HEIGHT + 0.12, 8]} />
        <meshStandardMaterial color={STONE} roughness={1} flatShading />
      </mesh>
      <mesh position={[0, BASE_HEIGHT - 0.02, 0]} rotation-y={Math.PI / 8} castShadow receiveShadow>
        <cylinderGeometry args={[0.39, 0.41, 0.05, 8]} />
        <meshStandardMaterial color="#bdb7a9" roughness={1} flatShading />
      </mesh>
      {[0, 1].map((step) => (
        <mesh
          key={step}
          position={[0, BASE_HEIGHT / 2 - 0.045 - step * 0.09, 0.5 + step * 0.12]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.26, BASE_HEIGHT - step * 0.09, 0.14]} />
          <meshStandardMaterial color="#b3ad9f" roughness={1} />
        </mesh>
      ))}

      {/* La tour : cinq bandes qui s'affinent */}
      {Array.from({ length: BANDS }, (_, band) => {
        const bottom = BASE_HEIGHT + band * BAND_HEIGHT;
        return (
          <mesh key={band} position={[0, bottom + BAND_HEIGHT / 2, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[towerRadius(bottom + BAND_HEIGHT), towerRadius(bottom), BAND_HEIGHT, 18]} />
            <meshStandardMaterial color={band % 2 === 0 ? RED : WHITE} roughness={0.8} />
          </mesh>
        );
      })}

      {/* Porte en bois dans son encadrement de pierre */}
      <mesh position={[0, BASE_HEIGHT + 0.16, BOTTOM_RADIUS - 0.035]} castShadow>
        <boxGeometry args={[0.2, 0.32, 0.05]} />
        <meshStandardMaterial color="#cfc9bb" roughness={0.9} />
      </mesh>
      <mesh position={[0, BASE_HEIGHT + 0.145, BOTTOM_RADIUS - 0.02]}>
        <boxGeometry args={[0.14, 0.27, 0.05]} />
        <meshStandardMaterial color="#6b4a33" roughness={0.85} />
      </mesh>
      <mesh position={[0.04, BASE_HEIGHT + 0.14, BOTTOM_RADIUS + 0.008]}>
        <sphereGeometry args={[0.012, 8, 6]} />
        <meshStandardMaterial color="#d9b24a" roughness={0.4} />
      </mesh>

      {/* Fenêtres */}
      {WINDOWS.map(([y, angle]) => (
        <group key={angle} rotation-y={angle}>
          <mesh position={[0, y, towerRadius(y) - 0.012]}>
            <boxGeometry args={[0.085, 0.125, 0.04]} />
            <meshStandardMaterial color="#cfc9bb" roughness={0.9} />
          </mesh>
          <mesh position={[0, y, towerRadius(y) - 0.004]}>
            <boxGeometry args={[0.055, 0.095, 0.04]} />
            <meshStandardMaterial color="#2f3b4c" roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* Galerie : console, plancher et rambarde */}
      <mesh position={[0, TOWER_TOP - 0.035, 0]} castShadow>
        <cylinderGeometry args={[GALLERY_RADIUS - 0.02, TOP_RADIUS, 0.07, 18]} />
        <meshStandardMaterial color={IRON} roughness={0.8} />
      </mesh>
      <mesh position={[0, TOWER_TOP + 0.022, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[GALLERY_RADIUS, GALLERY_RADIUS, 0.045, 18]} />
        <meshStandardMaterial color={IRON} roughness={0.8} />
      </mesh>
      {Array.from({ length: RAIL_POSTS }, (_, index) => {
        const angle = (index / RAIL_POSTS) * Math.PI * 2;
        return (
          <mesh
            key={index}
            position={[
              Math.sin(angle) * (GALLERY_RADIUS - 0.02),
              LANTERN_BASE + 0.06,
              Math.cos(angle) * (GALLERY_RADIUS - 0.02),
            ]}
          >
            <cylinderGeometry args={[0.007, 0.007, 0.12, 5]} />
            <meshStandardMaterial color={IRON} roughness={0.7} />
          </mesh>
        );
      })}
      <mesh position={[0, LANTERN_BASE + 0.12, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[GALLERY_RADIUS - 0.02, 0.008, 5, 24]} />
        <meshStandardMaterial color={IRON} roughness={0.7} />
      </mesh>

      {/* Lanterne : muret, vitrage lumineux et ses montants */}
      <mesh position={[0, LANTERN_BASE + 0.025, 0]} castShadow>
        <cylinderGeometry args={[0.185, 0.195, 0.05, 16]} />
        <meshStandardMaterial color={WHITE} roughness={0.8} />
      </mesh>
      <mesh position={[0, LANTERN_BASE + 0.05 + GLASS_HEIGHT / 2, 0]}>
        <cylinderGeometry args={[0.155, 0.155, GLASS_HEIGHT, MULLIONS]} />
        <meshStandardMaterial color="#fff1c2" emissive="#ffd257" emissiveIntensity={1.3} roughness={0.3} flatShading />
      </mesh>
      {Array.from({ length: MULLIONS }, (_, index) => {
        const angle = (index / MULLIONS) * Math.PI * 2;
        return (
          <mesh
            key={index}
            position={[Math.sin(angle) * 0.158, LANTERN_BASE + 0.05 + GLASS_HEIGHT / 2, Math.cos(angle) * 0.158]}
          >
            <boxGeometry args={[0.014, GLASS_HEIGHT, 0.014]} />
            <meshStandardMaterial color={IRON} roughness={0.7} />
          </mesh>
        );
      })}

      {/* Toit : débord, cône rouge à huit pans et épi */}
      <mesh position={[0, ROOF_BASE + 0.015, 0]} castShadow>
        <cylinderGeometry args={[0.215, 0.215, 0.03, 16]} />
        <meshStandardMaterial color={IRON} roughness={0.8} />
      </mesh>
      <mesh position={[0, ROOF_BASE + 0.03 + 0.1, 0]} rotation-y={Math.PI / 8} castShadow>
        <coneGeometry args={[0.205, 0.2, 8]} />
        <meshStandardMaterial color={RED} roughness={0.8} flatShading />
      </mesh>
      <mesh position={[0, ROOF_BASE + 0.245, 0]}>
        <sphereGeometry args={[0.028, 10, 8]} />
        <meshStandardMaterial color={IRON} roughness={0.6} />
      </mesh>
      <mesh position={[0, ROOF_BASE + 0.31, 0]}>
        <cylinderGeometry args={[0.004, 0.006, 0.1, 5]} />
        <meshStandardMaterial color={IRON} roughness={0.6} />
      </mesh>

      {/* Faisceau double qui tourne : deux cônes très légers, pointe vers la lampe, qui s'éteignent au loin */}
      <group ref={beamRef} position={[0, LANTERN_BASE + 0.05 + GLASS_HEIGHT / 2, 0]} userData={{ dynamic: true }}>
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            geometry={BEAM_GEOMETRY}
            position={[side * (BEAM_LENGTH / 2 + 0.1), 0, 0]}
            rotation-z={(side * Math.PI) / 2}
          >
            <meshBasicMaterial
              color="#fff0b8"
              vertexColors
              transparent
              opacity={0.2}
              depthWrite={false}
              side={DoubleSide}
              blending={AdditiveBlending}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

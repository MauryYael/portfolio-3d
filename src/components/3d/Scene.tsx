import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { Zone } from '../../types/zone';
import { Boats } from './Boats';
import { CameraRig } from './CameraRig';
import { Clouds } from './Clouds';
import { Foam } from './Foam';
import { Dolphins } from './Dolphins';
import { Glints } from './Glints';
import { Island } from './Island';
import { Loader } from './Loader';
import { Ocean } from './Ocean';
import { Seagulls } from './Seagulls';
import { Sky } from './Sky';
import { TideWatch } from './tide/TideWatch';

interface SceneProps {
  activeZone: Zone | null;
  /** Une fiche est ouverte : la caméra décale l'image pour lui laisser la place. */
  isDetailOpen: boolean;
  onSelectZone: (zone: Zone) => void;
  /** L'utilisateur commence à tourner l'île (pour masquer une éventuelle astuce de première visite). */
  onRotateStart?: () => void;
}

const POLAR_ANGLE = 1.0;
const SKY = '#c4e8f2';

/**
 * Le Canvas R3F en plein écran, sous l'interface HTML, puis l'écran de chargement (HTML, hors du Canvas).
 * La caméra ne fait que tourner autour de l'île : ni translation, ni zoom, angle vertical fixe.
 * Le parent doit être en position relative et occuper l'écran (le <main> de App).
 */
export function Scene({ activeZone, isDetailOpen, onSelectZone, onRotateStart }: SceneProps) {
  return (
    <>
      <Canvas
        className="!absolute inset-0"
        shadows
        dpr={[1, 2]}
        camera={{ position: [3.9, 10.2, 14.6], fov: 32, near: 0.1, far: 200 }}
      >
        <color attach="background" args={[SKY]} />
        <fog attach="fog" args={[SKY, 22, 58]} />

        <hemisphereLight args={['#eaf7ff', '#a8d38a', 1.35]} />
        <directionalLight
          castShadow
          position={[6, 11, 7]}
          intensity={2.3}
          color="#fff1d8"
          // Zone d'ombres élargie en largeur : la vedette (rayon 9,2) y reste sur tout son tour, sinon son ombre
          // disparaît sur un tiers du trajet. La texture s'élargit d'autant, pour garder la même finesse sur l'île.
          shadow-mapSize={[2560, 2048]}
          shadow-camera-left={-10}
          shadow-camera-right={10}
          shadow-camera-top={8}
          shadow-camera-bottom={-8}
          shadow-camera-near={1}
          shadow-camera-far={30}
          shadow-bias={-0.0004}
          shadow-normalBias={0.03}
        />

        <Suspense fallback={null}>
          <Island activeZone={activeZone} onSelectZone={onSelectZone} />
          <Boats />
        </Suspense>
        <Ocean />
        <Foam />
        <Glints />
        <Dolphins />
        <Sky />
        <Clouds />
        <Seagulls />
        {/* Easter egg (hors évaluation) : tout est dans le dossier ./tide. */}
        <TideWatch enabled={activeZone === null} />

        <CameraRig activeZone={activeZone} isDetailOpen={isDetailOpen} />
        <OrbitControls
          makeDefault
          target={[0, 0.5, 0]}
          enablePan={false}
          enableZoom={false}
          enableDamping
          dampingFactor={0.08}
          rotateSpeed={0.55}
          minPolarAngle={POLAR_ANGLE}
          maxPolarAngle={POLAR_ANGLE}
          onStart={onRotateStart}
        />
      </Canvas>
      <Loader />
    </>
  );
}

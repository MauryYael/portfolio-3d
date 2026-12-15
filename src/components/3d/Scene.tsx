import { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerformanceMonitor } from '@react-three/drei';
import type { Zone } from '../../types/zone';
import { createSceneRenderer, type Rendering, useRendering } from './utils/graphics';
import { Boats } from './Boats';
import { CameraRig } from './CameraRig';
import { Clouds } from './Clouds';
import { Foam } from './Foam';
import { Dolphins } from './Dolphins';
import { Glints } from './Glints';
import { Island } from './Island';
import { Loader } from './Loader';
import { Ocean } from './Ocean';
import { RestWhenIdle } from './RestWhenIdle';
import { Seagulls } from './Seagulls';
import { SceneReady } from './SceneReady';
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
 * Finesse de l'image : un écran « Retina » dessine 2 ou 3 pixels par point. Au-delà de 2, la différence ne se
 * voit plus et le travail de la carte graphique s'envole. On commence au plus fin que l'écran permet.
 * Sans carte graphique, chaque pixel est calculé par le processeur : on s'en tient à 1.
 */
const SHARPEST = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
/** Pas de réglage de la finesse quand l'appareil peine, ou qu'il a de nouveau de la marge. */
const DPR_STEP = 0.5;

/**
 * Quand dessiner l'île.
 * - Avec une carte graphique : en continu, comme toujours.
 * - Sans carte graphique : rien avant que ses programmes de dessin soient prêts (sinon chaque image les attend et la
 *   page se fige), puis seulement à la demande (voir RestWhenIdle).
 * - Tant que le moteur de rendu n'existe pas, il n'y a rien à dessiner.
 */
function frameloopFor(rendering: Rendering, isCompiled: boolean) {
  if (rendering === 'hardware') return 'always';
  return rendering === 'software' && isCompiled ? 'demand' : 'never';
}

/**
 * Le Canvas R3F en plein écran, sous l'interface HTML, puis l'écran de chargement (HTML, hors du Canvas).
 * La caméra ne fait que tourner autour de l'île : ni translation, ni zoom, angle vertical fixe.
 * Le parent doit être en position relative et occuper l'écran (le <main> de App).
 */
export function Scene({ activeZone, isDetailOpen, onSelectZone, onRotateStart }: SceneProps) {
  /** L'île est entière à l'écran (voir SceneReady) : l'écran de chargement se retire. State interne à la 3D. */
  const [isReady, setIsReady] = useState(false);
  const [dpr, setDpr] = useState(SHARPEST);
  /** Les programmes de dessin de l'île sont prêts (voir SceneReady). */
  const [isCompiled, setIsCompiled] = useState(false);
  const rendering = useRendering();
  const isSoftware = rendering === 'software';

  return (
    <>
      <Canvas
        className="!absolute inset-0"
        shadows
        dpr={isSoftware ? 1 : dpr}
        frameloop={frameloopFor(rendering, isCompiled)}
        // Le moteur de rendu habituel de R3F, qui note au passage s'il y a une carte graphique.
        gl={createSceneRenderer}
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
          <SceneReady onCompiled={() => setIsCompiled(true)} onReady={() => setIsReady(true)} />
        </Suspense>
        {/* Appareil qui peine (moins de 40 images par seconde) : l'image devient un peu moins fine, puis le redevient
            s'il retrouve de la marge. Il ne mesure qu'une fois l'île prête : la mise en route ralentit toujours. */}
        {isReady && rendering === 'hardware' && (
          <PerformanceMonitor
            flipflops={3}
            onDecline={() => setDpr((value) => Math.max(1, value - DPR_STEP))}
            onIncline={() => setDpr((value) => Math.min(SHARPEST, value + DPR_STEP))}
            onFallback={() => setDpr(1)}
          />
        )}
        {isSoftware && <RestWhenIdle isCompiled={isCompiled} activeZone={activeZone} isDetailOpen={isDetailOpen} />}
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
          // Sans carte graphique, pas d'inertie : à 4 images par seconde, l'île glisserait encore une demi-minute après
          // qu'on l'a lâchée, et chaque image fige la page.
          enableDamping={!isSoftware}
          dampingFactor={0.08}
          rotateSpeed={0.55}
          minPolarAngle={POLAR_ANGLE}
          maxPolarAngle={POLAR_ANGLE}
          onStart={onRotateStart}
        />
      </Canvas>
      <Loader isReady={isReady} />
    </>
  );
}

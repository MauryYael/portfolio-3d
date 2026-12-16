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
  isDetailOpen: boolean;
  onSelectZone: (zone: Zone) => void;
  onRotateStart?: () => void;
}

const POLAR_ANGLE = 1.0;
const SKY = '#c4e8f2';

const SHARPEST = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
const DPR_STEP = 0.5;

function frameloopFor(rendering: Rendering, isCompiled: boolean) {
  if (rendering === 'hardware') return 'always';
  return rendering === 'software' && isCompiled ? 'demand' : 'never';
}

export function Scene({ activeZone, isDetailOpen, onSelectZone, onRotateStart }: SceneProps) {
  const [isReady, setIsReady] = useState(false);
  const [dpr, setDpr] = useState(SHARPEST);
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
        <TideWatch enabled={activeZone === null} />

        <CameraRig activeZone={activeZone} isDetailOpen={isDetailOpen} />
        <OrbitControls
          makeDefault
          target={[0, 0.5, 0]}
          enablePan={false}
          enableZoom={false}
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

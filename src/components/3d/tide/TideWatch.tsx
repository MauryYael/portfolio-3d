import { lazy, Suspense, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { Group, Mesh, MeshBasicMaterial, Quaternion, Vector3 } from 'three';
import { ambientTime, prefersReducedMotion } from '../utils/motion';
import { waveHeight } from '../utils/waves';
import { Model } from '../Model';
import { preloadModels } from '../modelCache';
import { readTidePhase, takeSounding, tide, tideBerth, useTidePhase } from './tideGauge';

const SpringTide = lazy(() => import('./SpringTide'));

const BERTH = 8.3;
const HEADING = Math.PI / 2;
const HULL_HEIGHT = 0.72;
const HULL = '/models/water/boat-fishing-small.glb';
preloadModels(HULL);
const ROD_FOOT = new Vector3(0.05, 0.27, -0.3);
const ROD_TIP = new Vector3(0.05, 1.02, -1.0);
const FLOAT_X = -1.55;
const FLOAT_Z = BERTH + 0.1;
const REACH = 1.2;

const UP = new Vector3(0, 1, 0);
const ROD_MIDDLE = ROD_FOOT.clone().add(ROD_TIP).multiplyScalar(0.5);
const ROD_LENGTH = ROD_FOOT.distanceTo(ROD_TIP);
const ROD_TILT = new Quaternion().setFromUnitVectors(UP, ROD_TIP.clone().sub(ROD_FOOT).normalize());

const CLICK_TOLERANCE = 6;
const RIPPLE_TIME = 900;

const tip = new Vector3();
const hook = new Vector3();
const span = new Vector3();

interface TideWatchProps {
  enabled: boolean;
}

export function TideWatch({ enabled }: TideWatchProps) {
  const phase = useTidePhase();
  const dockRef = useRef<Group>(null);
  const boatRef = useRef<Group>(null);
  const floatRef = useRef<Group>(null);
  const lineRef = useRef<Mesh>(null);
  const rippleRef = useRef<Mesh>(null);
  const bite = useRef({ at: -10000, strength: 0 });

  useFrame(({ clock, size }) => {
    const dock = dockRef.current;
    const boat = boatRef.current;
    const float = floatRef.current;
    const line = lineRef.current;
    const ripple = rippleRef.current;
    if (!dock || !boat || !float || !line || !ripple) return;
    const t = ambientTime(clock);
    const age = (performance.now() - bite.current.at) / 1000;
    const jolt = prefersReducedMotion() ? 0 : bite.current.strength * Math.exp(-3.5 * age) * Math.sin(13 * age);

    const bearing = tideBerth(size.width / size.height);
    const cos = Math.cos(bearing);
    const sin = Math.sin(bearing);
    dock.rotation.y = bearing;

    boat.position.y = waveHeight(BERTH * sin, BERTH * cos, t) - 0.04 + tide.swell * 0.14;
    boat.rotation.z = Math.sin(t * 0.9 + 2) * 0.06 + jolt + tide.swell * 0.24;
    boat.updateMatrix();

    const sunk = readTidePhase() === 'calm' ? 0 : 0.32;
    const swell = waveHeight(FLOAT_X * cos + FLOAT_Z * sin, FLOAT_Z * cos - FLOAT_X * sin, t);
    float.position.y = swell - sunk - jolt * 1.6;

    tip.copy(ROD_TIP).applyMatrix4(boat.matrix);
    hook.set(FLOAT_X, float.position.y + 0.08, FLOAT_Z);
    const length = span.copy(hook).sub(tip).length();
    line.position.copy(tip).add(hook).multiplyScalar(0.5);
    line.quaternion.setFromUnitVectors(UP, span.divideScalar(length));
    line.scale.set(1, length, 1);

    const spread = age / (RIPPLE_TIME / 1000);
    ripple.visible = spread < 1;
    if (!ripple.visible) return;
    ripple.scale.setScalar(0.2 + 0.75 * spread);
    (ripple.material as MeshBasicMaterial).opacity = 0.7 * (1 - spread) ** 1.5;
  });

  function handleClick(event: ThreeEvent<MouseEvent>) {
    event.stopPropagation();
    if (event.delta > CLICK_TOLERANCE) return;
    bite.current = { at: performance.now(), strength: 0.05 + 0.035 * takeSounding() };
  }

  return (
    <>
      <group ref={dockRef}>
        <group ref={boatRef} position={[0, 0, BERTH]} rotation-y={HEADING}>
          <Suspense fallback={null}>
            <Model url={HULL} height={HULL_HEIGHT} />
          </Suspense>
          <mesh position={ROD_MIDDLE} quaternion={ROD_TILT} castShadow>
            <cylinderGeometry args={[0.018, 0.04, ROD_LENGTH, 6]} />
            <meshStandardMaterial color="#e8a44c" roughness={0.8} />
          </mesh>
          <mesh position={ROD_FOOT} quaternion={ROD_TILT} castShadow>
            <cylinderGeometry args={[0.052, 0.052, 0.1, 8]} />
            <meshStandardMaterial color="#3d2c1e" roughness={0.9} />
          </mesh>
        </group>
        <group ref={floatRef} position={[FLOAT_X, 0, FLOAT_Z]}>
          <mesh position-y={0.03}>
            <sphereGeometry args={[0.1, 12, 8]} />
            <meshStandardMaterial color="#e0452f" roughness={0.6} emissive="#e0452f" emissiveIntensity={0.25} />
          </mesh>
          <mesh position-y={0.13}>
            <sphereGeometry args={[0.058, 10, 6]} />
            <meshStandardMaterial color="#fbf7ee" roughness={0.6} emissive="#fbf7ee" emissiveIntensity={0.25} />
          </mesh>
        </group>
        <mesh ref={lineRef}>
          <cylinderGeometry args={[0.013, 0.013, 1, 4]} />
          <meshBasicMaterial color="#fbf7ee" />
        </mesh>
        {(enabled || phase !== 'calm') && (
          <mesh position={[FLOAT_X / 2 + 0.2, 0.3, BERTH]} onClick={handleClick}>
            <sphereGeometry args={[REACH, 10, 8]} />
            <meshBasicMaterial visible={false} />
          </mesh>
        )}
        <mesh ref={rippleRef} visible={false} position={[FLOAT_X, 0.03, FLOAT_Z]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.8, 1, 24]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
      {phase !== 'calm' && (
        <Suspense fallback={null}>
          <SpringTide />
        </Suspense>
      )}
    </>
  );
}

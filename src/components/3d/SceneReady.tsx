import { useEffect, useEffectEvent } from 'react';
import { useThree } from '@react-three/fiber';
import type { Camera, Object3D, WebGLRenderer } from 'three';

interface SceneReadyProps {
  onCompiled?: () => void;
  onReady: () => void;
}

const COMPILE_LIMIT = 5000;
const CHECK_EVERY = 10;

interface ProgramRecord {
  isReady: () => boolean;
  getUniforms: () => unknown;
}

interface MaterialRecord {
  currentProgram?: ProgramRecord;
}

function programOf(gl: WebGLRenderer, material: object) {
  return (gl.properties.get(material) as MaterialRecord).currentProgram;
}

const pause = () => new Promise((resolve) => setTimeout(resolve, CHECK_EVERY));

async function prepareScene(gl: WebGLRenderer, scene: Object3D, camera: Camera, isCancelled: () => boolean) {
  const pending = gl.compile(scene, camera);

  if (!gl.extensions.has('KHR_parallel_shader_compile')) {
    const done = new Set<ProgramRecord>();
    for (const material of pending) {
      const program = programOf(gl, material);
      if (!program || done.has(program)) continue;
      done.add(program);
      await pause();
      if (isCancelled()) return;
      if (programOf(gl, material) === program) program.getUniforms();
    }
    return;
  }

  const start = performance.now();
  while (pending.size > 0 && !isCancelled() && performance.now() - start < COMPILE_LIMIT) {
    for (const material of pending) {
      const program = programOf(gl, material);
      if (!program || program.isReady()) pending.delete(material);
    }
    if (pending.size > 0) await pause();
  }
}

export function SceneReady({ onCompiled, onReady }: SceneReadyProps) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const announce = useEffectEvent(onReady);
  const announceCompiled = useEffectEvent(() => onCompiled?.());

  useEffect(() => {
    let cancelled = false;
    let frame = 0;
    void prepareScene(gl, scene, camera, () => cancelled).then(() => {
      if (cancelled) return;
      announceCompiled();
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          if (!cancelled) announce();
        });
      });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [gl, scene, camera]);

  return null;
}

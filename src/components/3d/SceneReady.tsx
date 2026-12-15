import { useEffect, useEffectEvent } from 'react';
import { useThree } from '@react-three/fiber';
import type { Camera, Object3D, WebGLRenderer } from 'three';

interface SceneReadyProps {
  /** Les programmes de dessin sont prêts : l'île peut être dessinée sans que la page attende la carte graphique. */
  onCompiled?: () => void;
  onReady: () => void;
}

/** Au plus, on attend la carte graphique ce temps-là : au-delà, l'île s'affiche quand même. */
const COMPILE_LIMIT = 5000;
/** Intervalle entre deux coups d'œil à la préparation, en millisecondes. */
const CHECK_EVERY = 10;

/** Le programme de dessin d'un matériau, tel que three.js le garde. */
interface ProgramRecord {
  isReady: () => boolean;
  getUniforms: () => unknown;
}

/** Ce que three.js garde pour chaque matériau : son programme de dessin, absent si le matériau a été jeté. */
interface MaterialRecord {
  currentProgram?: ProgramRecord;
}

function programOf(gl: WebGLRenderer, material: object) {
  return (gl.properties.get(material) as MaterialRecord).currentProgram;
}

const pause = () => new Promise((resolve) => setTimeout(resolve, CHECK_EVERY));

/**
 * Fait préparer par la carte graphique les programmes de dessin de toute la scène, sans bloquer la page,
 * et attend qu'ils soient prêts.
 *
 * C'est ce que fait déjà `gl.compileAsync` de three.js, à une différence près : si un objet quitte la scène pendant
 * l'attente (un composant démonté), compileAsync plante et ne répond plus jamais, et l'écran de chargement resterait
 * affiché. Ici, un matériau jeté est simplement rayé de la liste.
 */
async function prepareScene(gl: WebGLRenderer, scene: Object3D, camera: Camera, isCancelled: () => boolean) {
  const pending = gl.compile(scene, camera);

  // Sans préparation en arrière-plan (extension KHR_parallel_shader_compile, absente des rendus sans carte
  // graphique), on ne peut pas demander si un programme est prêt sans figer la page jusqu'à ce qu'il le soit.
  // On les attend donc un par un, chacun dans sa propre tâche, avec une pause entre deux : la page reste réactive.
  // Sinon, la première image les attendait tous d'un bloc (2 s de page figée sur un téléphone sans carte graphique).
  if (!gl.extensions.has('KHR_parallel_shader_compile')) {
    const done = new Set<ProgramRecord>();
    for (const material of pending) {
      const program = programOf(gl, material);
      if (!program || done.has(program)) continue;
      done.add(program);
      await pause();
      if (isCancelled()) return;
      // Le matériau a pu être jeté pendant la pause : on ne touche qu'à un programme toujours en service.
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

/**
 * Prévient quand l'île est prête à être montrée.
 *
 * Il est rangé dans le même <Suspense> que l'île : React ne l'affiche qu'avec elle, une fois tous ses modèles
 * arrivés. Il fait alors préparer la scène par la carte graphique (prepareScene), puis attend que deux images aient
 * été dessinées : à ce moment, l'île est entière à l'écran.
 * Avant, l'écran de chargement se retirait dès qu'aucun fichier n'était en cours, parfois entre deux modèles :
 * on voyait la mer et la trace de l'île dans le lagon, sans l'île.
 */
export function SceneReady({ onCompiled, onReady }: SceneReadyProps) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  // Toujours la dernière version de onReady, sans relancer la préparation à chaque rendu du parent.
  const announce = useEffectEvent(onReady);
  const announceCompiled = useEffectEvent(() => onCompiled?.());

  // Système extérieur : la carte graphique et les images du navigateur.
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

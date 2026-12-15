// EASTER EGG (hors évaluation, réalisé avec Claude), voir tideGauge.ts.
// Le « sémaphore » : en vrai, la pancarte que la chose brandit au bout d'un bras, sur un manche en bois.
// Ce qui est collé dessus est une simple image, dessinée à part : l'« avis aux navigateurs » (NOTICE, plus bas).
// L'origine du groupe est la poignée : c'est elle qu'on accroche au bras.
import { useRef } from 'react';
import { useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Group, MathUtils } from 'three';
import type { WebGLProgramParametersWithUniforms } from 'three';
import { prefersReducedMotion } from '../utils/motion';
import { tide } from './tideGauge';
import { HOIST_AT, HOIST_TIME, score } from './tideTable';

/**
 * L'« avis aux navigateurs » : en vrai, l'affiche. Une image à part, au format 3:4, en hauteur.
 * Pour la changer : remplacer ce fichier, ou passer par notice/print.py (voir le README).
 */
const NOTICE = '/tide/notice.webp';

/** Taille de l'affiche dans la scène : largeur 3, hauteur 4, comme l'image. */
const WIDTH = 2.88;
const HEIGHT = 3.84;
/** Le carton dépasse un peu autour de l'affiche. */
const MARGIN = 0.08;
/** Hauteur du milieu de l'affiche au-dessus de la poignée : le bas de l'affiche reste à 0,4 au-dessus de la main. */
const RISE = 0.4 + HEIGHT / 2;

/**
 * De combien la pancarte est comptée plus près de la caméra qu'elle ne l'est (voir bringForward).
 * Mesuré : vu de face, un bras passe au plus à 1,5 devant elle. Plus grand, elle se verrait à travers le corps
 * de la chose quand on tourne autour.
 */
const LIFT = 2.4;
const lift = { value: 0 };

/**
 * Fait passer la pancarte devant les bras qui remuent autour d'elle. Elle est dessinée au même endroit, mais
 * comptée comme plus proche de la caméra au moment de décider ce qui cache quoi : un bras qui passe juste devant
 * elle semble passer derrière. Ce qui est vraiment loin devant elle (l'île, par exemple) la cache toujours.
 */
function bringForward(shader: WebGLProgramParametersWithUniforms) {
  shader.uniforms.tideLift = lift;
  shader.vertexShader = shader.vertexShader
    .replace(
      '#include <common>',
      `#include <common>
      uniform float tideLift;`,
    )
    .replace(
      '#include <project_vertex>',
      `#include <project_vertex>
      vec4 tideNearer = projectionMatrix * (mvPosition + vec4(0.0, 0.0, min(tideLift, -0.5 * mvPosition.z), 0.0));
      gl_Position.z = tideNearer.z / tideNearer.w * gl_Position.w;`,
    );
}

/** De 0 à 1, en dépassant un peu avant de se poser : la pancarte jaillit puis se cale. */
function spring(x: number) {
  const t = Math.min(1, Math.max(0, x)) - 1;
  return 1 + 2.70158 * t * t * t + 1.70158 * t * t;
}

export function Semaphore() {
  const boardRef = useRef<Group>(null);
  // Vue de biais et de loin : ce réglage garde l'affiche nette.
  const notice = useTexture(NOTICE, (loaded) => {
    loaded.anisotropy = 8;
  });

  // La pancarte se balance au bout du bras, un peu penchée en arrière pour qu'on la lise d'en haut.
  useFrame(() => {
    const board = boardRef.current;
    if (!board) return;
    const still = prefersReducedMotion();
    const sway = still ? 0 : 1;
    // Elle n'apparaît qu'à la fin : la chose la sort de l'eau au bout de son bras, une fois redressée.
    const hoist = still ? 1 : spring((score.time - HOIST_AT) / HOIST_TIME);
    board.visible = hoist > 0.002;
    board.scale.setScalar(Math.max(hoist, 0.002));
    // Tant qu'elle sort de l'eau, elle reste à sa vraie place : sinon on la verrait à travers la mer.
    lift.value = LIFT * MathUtils.clamp(hoist, 0, 1);
    board.rotation.x = -0.22 + sway * 0.05 * Math.sin(tide.clock * 1.1);
    board.rotation.z = sway * 0.09 * Math.sin(tide.clock * 0.8 + 0.6);
  });

  return (
    <group ref={boardRef}>
      <mesh position={[0, 0.7, -0.1]}>
        <boxGeometry args={[0.14, 2.6, 0.14]} />
        <meshStandardMaterial color="#8b6844" roughness={0.9} emissive="#8b6844" emissiveIntensity={0.15} />
      </mesh>
      <group position={[0, RISE, 0]}>
        <mesh>
          <boxGeometry args={[WIDTH + MARGIN * 2, HEIGHT + MARGIN * 2, 0.07]} />
          <meshStandardMaterial
            color="#c9a878"
            roughness={0.95}
            emissive="#c9a878"
            emissiveIntensity={0.22}
            onBeforeCompile={bringForward}
          />
        </mesh>
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[WIDTH, HEIGHT]} />
          {/* L'affiche s'éclaire un peu elle-même : elle doit rester lisible dans le noir. */}
          <meshStandardMaterial
            map={notice}
            emissiveMap={notice}
            emissive="#ffffff"
            emissiveIntensity={0.42}
            roughness={0.95}
            onBeforeCompile={bringForward}
          />
        </mesh>
      </group>
    </group>
  );
}

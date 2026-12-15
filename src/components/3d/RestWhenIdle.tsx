import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { Zone } from '../../types/zone';

/** Une fois les programmes de dessin prêts : l'écran de chargement se retire, puis la caméra se met en place. */
const INTRO_MS = 2500;
/** Après un geste (glisser, survoler, toucher, clavier) : le temps que la rotation et ses effets retombent. */
const GESTURE_MS = 2000;
/** Après l'ouverture ou la fermeture d'un pôle : le voyage de la caméra dure 1,8 s. */
const TRAVEL_MS = 2500;
const GESTURES = ['pointerdown', 'pointermove', 'wheel', 'keydown', 'resize'] as const;

interface RestWhenIdleProps {
  /** Les programmes de dessin sont prêts : avant, le Canvas ne dessine rien (`frameloop="never"`). */
  isCompiled: boolean;
  activeZone: Zone | null;
  isDetailOpen: boolean;
}

/** Garde l'île éveillée au moins `ms` millisecondes de plus, et demande une image tout de suite. */
function stayAwake(until: { current: number }, ms: number, invalidate: () => void) {
  until.current = Math.max(until.current, performance.now() + ms);
  invalidate();
}

/**
 * Appareil sans carte graphique (voir utils/graphics.ts) : l'île n'est redessinée que quand il se passe quelque
 * chose. À son arrivée, pendant un geste, pendant un voyage de la caméra. Le reste du temps, l'image reste figée
 * (la houle et les bateaux s'arrêtent) et la page reste réactive.
 * Le Canvas est alors en `frameloop="demand"` : chaque image doit être demandée (`invalidate`).
 */
export function RestWhenIdle({ isCompiled, activeZone, isDetailOpen }: RestWhenIdleProps) {
  const invalidate = useThree((state) => state.invalidate);
  const awakeUntil = useRef(0);
  const lastView = useRef({ activeZone, isDetailOpen });

  useEffect(() => {
    if (isCompiled) stayAwake(awakeUntil, INTRO_MS, invalidate);
  }, [isCompiled, invalidate]);

  useEffect(() => {
    const last = lastView.current;
    if (last.activeZone === activeZone && last.isDetailOpen === isDetailOpen) return;
    lastView.current = { activeZone, isDetailOpen };
    stayAwake(awakeUntil, TRAVEL_MS, invalidate);
  }, [activeZone, isDetailOpen, invalidate]);

  useEffect(() => {
    const handleGesture = () => stayAwake(awakeUntil, GESTURE_MS, invalidate);
    for (const type of GESTURES) window.addEventListener(type, handleGesture, { passive: true });
    return () => {
      for (const type of GESTURES) window.removeEventListener(type, handleGesture);
    };
  }, [invalidate]);

  useFrame(() => {
    if (performance.now() < awakeUntil.current) invalidate();
  });

  return null;
}

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import type { Zone } from '../../types/zone';

const INTRO_MS = 2500;
const GESTURE_MS = 2000;
const TRAVEL_MS = 2500;
const GESTURES = ['pointerdown', 'pointermove', 'wheel', 'keydown', 'resize'] as const;

interface RestWhenIdleProps {
  isCompiled: boolean;
  activeZone: Zone | null;
  isDetailOpen: boolean;
}

function stayAwake(until: { current: number }, ms: number, invalidate: () => void) {
  until.current = Math.max(until.current, performance.now() + ms);
  invalidate();
}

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

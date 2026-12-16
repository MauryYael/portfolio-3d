import { useMemo } from 'react';
import { Html } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { ZONE_INFO } from '../../data/zones';
import type { Zone } from '../../types/zone';
import { ZONE_LAYOUT } from './zoneLayout';

type Vec3 = [number, number, number];

interface ZoneLabelProps {
  zone: Zone;
  position: Vec3;
  isHighlighted: boolean;
  showCallToAction: boolean;
  isHidden: boolean;
}

export function ZoneLabel({ zone, position, isHighlighted, showCallToAction, isHidden }: ZoneLabelProps) {
  const { title, subtitle } = ZONE_INFO[zone];
  const { bgClass, textClass } = ZONE_LAYOUT[zone];
  const gl = useThree((state) => state.gl);
  const portal = useMemo(() => ({ current: gl.domElement.parentElement ?? document.body }), [gl]);

  return (
    <Html position={position} center zIndexRange={[10, 0]} portal={portal} className="pointer-events-none select-none">
      <div
        className={`clay flex flex-col items-center rounded-2xl px-3 py-1.5 text-center whitespace-nowrap transition duration-300 md:px-4 md:py-2 ${
          isHighlighted ? 'scale-110' : 'scale-100'
        } ${isHidden ? 'translate-y-2 opacity-0' : 'opacity-100'}`}
      >
        <span className="font-display flex items-center gap-1.5 text-[13px] leading-tight font-semibold text-ink md:text-[15px]">
          <span className={`inline-block size-2 rounded-full ${bgClass}`} aria-hidden="true" />
          {title}
        </span>
        <span className="text-[11px] leading-tight text-ink/60 md:text-xs">{subtitle}</span>
        <span
          className={`grid text-[11px] font-semibold transition-all duration-300 ${textClass} ${
            showCallToAction ? 'mt-0.5 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <span className="overflow-hidden">Cliquer pour explorer</span>
        </span>
      </div>
    </Html>
  );
}

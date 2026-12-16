import type { CSSProperties } from 'react';
import type { OrbVisual } from '../../types/bubble';
import { Icon } from './Icon';

interface OrbVisualViewProps {
  visual: OrbVisual;
}

export function OrbVisualView({ visual }: OrbVisualViewProps) {
  if (visual.kind === 'photo') {
    return (
      <>
        <img
          src={visual.src}
          alt=""
          className="lg-layer orb-photo"
          style={{ objectPosition: visual.position }}
          draggable={false}
        />
        <span className="lg-layer lg-tint orb-tint-lens" aria-hidden="true" />
      </>
    );
  }

  if (visual.kind === 'logo') {
    return (
      <>
        <span
          className={`lg-layer lg-tint ${visual.tone === 'dark' ? 'orb-tint-ink' : 'orb-tint-paper'}`}
          aria-hidden="true"
        />
        <span className="lg-layer orb-visual">
          <img src={visual.src} alt="" className="orb-logo" draggable={false} />
        </span>
      </>
    );
  }

  if (visual.kind === 'logos') {
    return (
      <>
        <span className="lg-layer lg-tint" aria-hidden="true" />
        <span className="lg-layer orb-visual" aria-hidden="true">
          {visual.items.map((item, index) => (
            <span
              key={item.src}
              className={`orb-chip ${item.tone === 'dark' ? 'orb-chip-ink' : ''}`}
              style={{ '--angle': `${(index / visual.items.length) * 360}deg` } as CSSProperties}
            >
              <img src={item.src} alt="" draggable={false} />
            </span>
          ))}
        </span>
      </>
    );
  }

  if (visual.kind === 'document') {
    return (
      <>
        <span className="lg-layer lg-tint" aria-hidden="true" />
        <span className="lg-layer orb-visual" aria-hidden="true">
          <span className="orb-page">
            <span />
            <span />
            <span />
            <span />
            <span />
          </span>
        </span>
      </>
    );
  }

  return (
    <>
      <span className="lg-layer lg-tint" aria-hidden="true" />
      <span className="lg-layer orb-visual">
        <Icon name={visual.icon} className="size-[40%]" />
      </span>
    </>
  );
}

import type { CSSProperties } from 'react';
import type { Bubble } from '../../types/bubble';
import type { OrbPosition } from '../../utils/constellation';
import { ORB_SIZE } from '../../utils/constellation';
import { OrbVisualView } from './OrbVisualView';

interface OrbProps {
  bubble: Bubble;
  /** Rang dans la constellation : décale l'apparition et fixe la place en pastille. */
  index: number;
  position: OrbPosition;
  isActive: boolean;
  onToggle: (bubbleId: string) => void;
}

/**
 * Une bulle ronde de la constellation. Sa place vient de variables CSS :
 * le CSS la fait jaillir du bâtiment, flotter, puis se ranger en pastille
 * quand une fiche est ouverte (voir index.css).
 */
export function Orb({ bubble, index, position, isActive, onToggle }: OrbProps) {
  const style = {
    '--i': index,
    '--x': position.x,
    '--y': position.y,
    '--size': ORB_SIZE[bubble.size],
  } as CSSProperties;

  function handleClick() {
    onToggle(bubble.id);
  }

  return (
    <div className="orb" style={style} data-active={isActive}>
      <button type="button" className="orb-button" onClick={handleClick} aria-pressed={isActive} title={bubble.label}>
        <span className="orb-float">
          <span className="orb-disc">
            <span className="lg-layer lg-shadow" aria-hidden="true" />
            <span className="orb-clip">
              <span className="lg-layer lg-backdrop" aria-hidden="true" />
              <OrbVisualView visual={bubble.visual} />
            </span>
          </span>
        </span>
        <span className="orb-label">{bubble.label}</span>
      </button>
    </div>
  );
}

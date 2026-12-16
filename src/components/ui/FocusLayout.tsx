import type { CSSProperties, ReactNode } from 'react';
import { ZONE_INFO } from '../../data/zones';
import type { Bubble as BubbleData, DetailState } from '../../types/bubble';
import type { Zone } from '../../types/zone';
import { getOrbPositions } from '../../utils/constellation';
import { Bubble } from './Bubble';
import { Orb } from './Orb';
import { ZoneHeader } from './ZoneHeader';

interface FocusLayoutProps {
  zone: Zone;
  isOpen: boolean;
  bubbles: BubbleData[];
  detail: DetailState | null;
  ficheTitle?: string;
  onOpenBubble: (bubbleId: string, itemId?: string | null) => void;
  onCloseBubble: () => void;
  onClose: () => void;
  onSelectZone: (zone: Zone) => void;
  children: ReactNode;
}

// bulle-titre + bulles + fiche
export function FocusLayout({
  zone,
  isOpen,
  bubbles,
  detail,
  ficheTitle,
  onOpenBubble,
  onCloseBubble,
  onClose,
  onSelectZone,
  children,
}: FocusLayoutProps) {
  const info = ZONE_INFO[zone];
  const titleId = `focus-title-${zone}`;
  const ficheTitleId = `fiche-title-${zone}`;

  const isDetailOpen = isOpen && detail !== null && detail.isOpen;
  const currentIndex = bubbles.findIndex((bubble) => bubble.id === detail?.bubbleId);
  const currentBubble = currentIndex === -1 ? null : bubbles[currentIndex];
  const positions = getOrbPositions(bubbles);

  function handleToggle(bubbleId: string) {
    if (isDetailOpen && bubbleId === detail?.bubbleId) onCloseBubble();
    else onOpenBubble(bubbleId);
  }

  function handleStep(step: number) {
    const next = (currentIndex + step + bubbles.length) % bubbles.length;
    onOpenBubble(bubbles[next].id);
  }

  const style = { '--zone': info.color, '--count': bubbles.length } as CSSProperties;

  return (
    <section
      aria-labelledby={titleId}
      inert={!isOpen}
      data-open={isOpen}
      data-detail={isDetailOpen}
      style={style}
      className="pointer-events-none absolute inset-0"
    >
      <ZoneHeader zone={zone} onSelectZone={onSelectZone} onClose={onClose} />

      <div className="constellation">
        {/* une Orb par bulle du pôle */}
        {bubbles.map((bubble, index) => (
          <Orb
            key={bubble.id}
            bubble={bubble}
            index={index}
            position={positions[index]}
            isActive={isDetailOpen && bubble.id === detail?.bubbleId}
            onToggle={handleToggle}
          />
        ))}
      </div>

      <Bubble
        titleId={ficheTitleId}
        kicker={`${info.shortTitle} · ${currentIndex + 1}/${bubbles.length}`}
        title={ficheTitle ?? currentBubble?.label ?? ''}
        accentClass={info.textClass}
        isOpen={isDetailOpen}
        onClose={onCloseBubble}
        onPrevious={() => handleStep(-1)}
        onNext={() => handleStep(1)}
      >
        {children}
      </Bubble>
    </section>
  );
}

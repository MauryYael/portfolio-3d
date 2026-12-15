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
  /** La fiche du pôle : `null` tant qu'aucune bulle n'a été ouverte. */
  detail: DetailState | null;
  /** Titre de la fiche quand un élément précis est ouvert (un projet). Par défaut : le nom de la bulle. */
  ficheTitle?: string;
  onOpenBubble: (bubbleId: string, itemId?: string | null) => void;
  onCloseBubble: () => void;
  onClose: () => void;
  onSelectZone: (zone: Zone) => void;
  /** Le contenu de la fiche ouverte. */
  children: ReactNode;
}

/**
 * La vue rapprochée d'un pôle :
 * - la bulle-titre en haut (ZoneHeader) ;
 * - la constellation de bulles rondes autour du bâtiment ;
 * - la fiche, qui s'ouvre au clic sur une bulle pendant que les autres se rangent en pastilles.
 * Toujours montée pour que la sortie s'anime ; fermée, elle devient inerte.
 */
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

  // Valeurs dérivées du state reçu : rien n'est stocké ici (ch. 4).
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

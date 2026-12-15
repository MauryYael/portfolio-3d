import type { CSSProperties, ReactNode } from 'react';
import { ZONE_INFO, ZONES } from '../../data/zones';
import type { Bubble, DetailState } from '../../types/bubble';
import type { Zone } from '../../types/zone';
import { getOrbPositions } from '../../utils/constellation';
import { Fiche } from './Fiche';
import { GlassBubble } from './GlassBubble';
import { Icon } from './Icon';
import { Orb } from './Orb';

interface FocusLayoutProps {
  zone: Zone;
  isOpen: boolean;
  bubbles: Bubble[];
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
 * - la bulle-titre en haut (nom du pôle, autres pôles, retour à l'île) ;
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
  const otherZones = ZONES.filter((other) => other !== zone);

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
      <div className="absolute top-3 left-1/2 w-max max-w-[calc(100%-1.5rem)] -translate-x-1/2 md:top-5">
        <GlassBubble contentClassName="flex items-center gap-3 py-2 pr-2 pl-2">
          <span
            className={`grid size-11 shrink-0 place-items-center rounded-full text-base-100 shadow-[inset_0_-3px_0_rgb(0_0_0/0.15),inset_0_2px_0_rgb(255_255_255/0.35)] ${info.bgClass}`}
          >
            <Icon name={info.icon} className="size-5" />
          </span>
          <div className="min-w-0 pr-1">
            <p className={`text-[11px] font-extrabold tracking-wider uppercase ${info.textClass}`}>{info.subtitle}</p>
            <h2 id={titleId} className="font-display truncate text-lg leading-tight font-semibold text-ink md:text-xl">
              {info.title}
            </h2>
          </div>
          <span className="hidden h-8 w-px bg-white/60 sm:block" aria-hidden="true" />
          <div className="hidden items-center gap-1.5 sm:flex">
            {otherZones.map((other) => {
              const otherInfo = ZONE_INFO[other];
              return (
                <button
                  key={other}
                  type="button"
                  onClick={() => onSelectZone(other)}
                  className={`lg-button grid size-9 place-items-center rounded-full ${otherInfo.textClass}`}
                  aria-label={`Aller au ${otherInfo.shortTitle}`}
                  title={otherInfo.title}
                >
                  <Icon name={otherInfo.icon} className="size-4" />
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="lg-button grid size-9 place-items-center rounded-full text-ink"
            aria-label="Revenir à la vue de l'île"
          >
            <Icon name="x" className="size-4" />
          </button>
        </GlassBubble>
      </div>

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

      <Fiche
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
      </Fiche>
    </section>
  );
}

import type { ReactNode } from 'react';
import { Icon } from './Icon';

interface BubbleProps {
  titleId: string;
  kicker: string;
  title: string;
  /** Classe de couleur du pôle pour le sur-titre. */
  accentClass: string;
  isOpen: boolean;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  children: ReactNode;
}

/**
 * La grande bulle qui s'ouvre quand on clique sur une bulle de la constellation.
 * En-tête fixe (titre, précédent, suivant, fermer), contenu qui défile.
 * Toujours montée pour que la sortie s'anime ; fermée, elle devient inerte.
 */
export function Bubble({
  titleId,
  kicker,
  title,
  accentClass,
  isOpen,
  onClose,
  onPrevious,
  onNext,
  children,
}: BubbleProps) {
  return (
    <div className="fiche-slot">
      <article className="fiche" aria-labelledby={titleId} inert={!isOpen}>
        <span className="lg-detail-layer lg-shadow" aria-hidden="true" />
        <span className="lg-detail-layer lg-backdrop" aria-hidden="true" />
        <span className="lg-detail-layer lg-tint" aria-hidden="true" />
        <div className="lg-detail-layer fiche-content">
          <header className="flex shrink-0 items-center gap-2 px-5 pt-4 pb-3 md:px-6 md:pt-5">
            <div className="min-w-0 flex-1">
              <p className={`text-[11px] font-extrabold tracking-wider uppercase ${accentClass}`}>{kicker}</p>
              <h3 id={titleId} className="font-display text-xl leading-tight font-semibold text-balance text-ink md:text-2xl">
                {title}
              </h3>
            </div>
            <button
              type="button"
              onClick={onPrevious}
              className="lg-button grid size-9 shrink-0 place-items-center rounded-full text-ink"
              aria-label="Bulle précédente"
            >
              <Icon name="chevron-left" className="size-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              className="lg-button grid size-9 shrink-0 place-items-center rounded-full text-ink"
              aria-label="Bulle suivante"
            >
              <Icon name="chevron-right" className="size-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="lg-button grid size-9 shrink-0 place-items-center rounded-full text-ink"
              aria-label="Fermer la fiche"
            >
              <Icon name="x" className="size-4" />
            </button>
          </header>
          <div className="fiche-body lg-scroll px-5 pb-5 md:px-6 md:pb-6">{children}</div>
        </div>
      </article>
    </div>
  );
}

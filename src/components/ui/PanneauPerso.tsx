import type { ReactNode } from 'react';
import { ZONE_CONTENT } from '../../data/content';
import { PASSIONS } from '../../data/perso';
import type { ZoneViewProps } from '../../types/bubble';
import { FicheGithub } from './fiches/FicheGithub';
import { FicheMontage } from './fiches/FicheMontage';
import { FichePassion } from './fiches/FichePassion';
import { FocusLayout } from './FocusLayout';

/** Le Pôle Perso : la moto et le surf à gauche, le montage vidéo et GitHub à droite. */
export function PanneauPerso({
  isOpen,
  detail,
  onOpenBubble,
  onCloseBubble,
  onClose,
  onSelectZone,
}: ZoneViewProps) {
  const passionIndex = PASSIONS.findIndex((passion) => passion.id === detail?.bubbleId);

  let fiche: ReactNode = null;
  if (passionIndex !== -1) {
    fiche = (
      <FichePassion
        passion={PASSIONS[passionIndex]}
      />
    );
  } else if (detail?.bubbleId === 'montage') {
    fiche = <FicheMontage />;
  } else if (detail?.bubbleId === 'github') {
    fiche = <FicheGithub />;
  }

  return (
    <FocusLayout
      zone="perso"
      isOpen={isOpen}
      bubbles={ZONE_CONTENT.perso}
      detail={detail}
      onOpenBubble={onOpenBubble}
      onCloseBubble={onCloseBubble}
      onClose={onClose}
      onSelectZone={onSelectZone}
    >
      {fiche}
    </FocusLayout>
  );
}

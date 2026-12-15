import type { ReactNode } from 'react';
import { BUBBLES } from '../../data/bubbles';
import { MONTAGE, PASSIONS } from '../../data/perso';
import type { GalleryImage, ZoneViewProps } from '../../types/bubble';
import { FicheContact } from './fiches/FicheContact';
import { FicheGithub } from './fiches/FicheGithub';
import { FicheMontage } from './fiches/FicheMontage';
import { FichePassion } from './fiches/FichePassion';
import { FocusLayout } from './FocusLayout';

// Les photos du pôle : les passions, puis le montage.
const PHOTO_GALLERY: GalleryImage[] = [
  ...PASSIONS.map((passion): GalleryImage => ({
    src: passion.image,
    alt: passion.imageAlt,
    caption: `${passion.title} · ${passion.subtitle}`,
    kind: 'photo',
  })),
  { src: MONTAGE.image, alt: MONTAGE.imageAlt, caption: MONTAGE.title, kind: 'photo' },
];

/** Le Pôle Perso : la moto et le surf à gauche, le montage vidéo et GitHub à droite. */
export function PanneauPerso({
  isOpen,
  detail,
  onOpenBubble,
  onCloseBubble,
  onClose,
  onSelectZone,
  onOpenLightbox,
}: ZoneViewProps) {
  const passionIndex = PASSIONS.findIndex((passion) => passion.id === detail?.bubbleId);

  let fiche: ReactNode = null;
  if (passionIndex !== -1) {
    fiche = (
      <FichePassion
        passion={PASSIONS[passionIndex]}
        onExpandPhoto={() => onOpenLightbox(PHOTO_GALLERY, passionIndex)}
      />
    );
  } else if (detail?.bubbleId === 'montage') {
    fiche = <FicheMontage onExpandPhoto={() => onOpenLightbox(PHOTO_GALLERY, PASSIONS.length)} />;
  } else if (detail?.bubbleId === 'github') {
    fiche = <FicheGithub />;
  } else if (detail?.bubbleId === 'contact') {
    fiche = <FicheContact zone="perso" />;
  }

  return (
    <FocusLayout
      zone="perso"
      isOpen={isOpen}
      bubbles={BUBBLES.perso}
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

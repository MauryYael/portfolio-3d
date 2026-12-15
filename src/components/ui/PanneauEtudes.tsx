import type { ReactNode } from 'react';
import { BUBBLES } from '../../data/bubbles';
import { SKILLS } from '../../data/etudes';
import type { ZoneViewProps } from '../../types/bubble';
import { FicheContact } from './fiches/FicheContact';
import { FicheCv } from './fiches/FicheCv';
import { FicheCyber } from './fiches/FicheCyber';
import { FicheDiplomes } from './fiches/FicheDiplomes';
import { FicheParcours } from './fiches/FicheParcours';
import { FicheTagGroups } from './fiches/FicheTagGroups';
import { FocusLayout } from './FocusLayout';

/** Le Pôle Études : diplômes, parcours et CV à gauche, compétences à droite. */
export function PanneauEtudes({ isOpen, detail, onOpenBubble, onCloseBubble, onClose, onSelectZone }: ZoneViewProps) {
  let fiche: ReactNode = null;
  if (detail?.bubbleId === 'diplomes') fiche = <FicheDiplomes />;
  else if (detail?.bubbleId === 'parcours') fiche = <FicheParcours />;
  else if (detail?.bubbleId === 'cv') fiche = <FicheCv />;
  else if (detail?.bubbleId === 'competences') {
    fiche = <FicheTagGroups intro="Ce que j’ai appris en cours et en pratiquant." groups={SKILLS} />;
  } else if (detail?.bubbleId === 'cyber') fiche = <FicheCyber />;
  else if (detail?.bubbleId === 'contact') fiche = <FicheContact zone="etudes" />;

  return (
    <FocusLayout
      zone="etudes"
      isOpen={isOpen}
      bubbles={BUBBLES.etudes}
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

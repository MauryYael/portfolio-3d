import type { DetailState } from '../../types/bubble';
import type { Zone } from '../../types/zone';
import { PanneauCodaCut } from './PanneauCodaCut';
import { PanneauEtudes } from './PanneauEtudes';
import { PanneauPerso } from './PanneauPerso';

interface ZonePanelProps {
  activeZone: Zone | null;
  detail: DetailState | null;
  onSelectZone: (zone: Zone) => void;
  onClose: () => void;
  onOpenBubble: (bubbleId: string, itemId?: string | null) => void;
  onCloseBubble: () => void;
}

// affiche les 3 pôles, seul celui ouvert a isOpen à true
export function ZonePanel({ activeZone, detail, onSelectZone, onClose, onOpenBubble, onCloseBubble }: ZonePanelProps) {
  // je regroupe les 4 fonctions pour les passer d'un coup avec {...actions}
  const actions = { onSelectZone, onClose, onOpenBubble, onCloseBubble };

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      <PanneauCodaCut isOpen={activeZone === 'codacut'} detail={activeZone === 'codacut' ? detail : null} {...actions} />
      <PanneauEtudes isOpen={activeZone === 'etudes'} detail={activeZone === 'etudes' ? detail : null} {...actions} />
      <PanneauPerso isOpen={activeZone === 'perso'} detail={activeZone === 'perso' ? detail : null} {...actions} />
    </div>
  );
}

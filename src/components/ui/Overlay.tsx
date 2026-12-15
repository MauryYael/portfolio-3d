import type { DetailState, GalleryImage, LightboxState } from '../../types/bubble';
import type { Zone } from '../../types/zone';
import { Brand } from './Brand';
import { FirstVisitHint } from './FirstVisitHint';
import { Lightbox } from './Lightbox';
import { LiquidGlassFilter } from './LiquidGlassFilter';
import { PanneauCodaCut } from './PanneauCodaCut';
import { PanneauEtudes } from './PanneauEtudes';
import { PanneauPerso } from './PanneauPerso';
import { ZoneNav } from './ZoneNav';

interface OverlayProps {
  activeZone: Zone | null;
  detail: DetailState | null;
  lightbox: LightboxState | null;
  visitedZones: Zone[];
  showHint: boolean;
  onSelectZone: (zone: Zone) => void;
  onClose: () => void;
  onOpenBubble: (bubbleId: string, itemId?: string | null) => void;
  onCloseBubble: () => void;
  onOpenLightbox: (images: GalleryImage[], index: number) => void;
  onCloseLightbox: () => void;
  onStepLightbox: (step: number) => void;
  onDismissHint: () => void;
}

/**
 * L'interface HTML posée sur la 3D.
 * Vue d'ensemble : logo, menu et astuce. Pôle ouvert : sa constellation et sa fiche.
 * pointer-events-none laisse passer les clics vers le Canvas.
 */
export function Overlay({
  activeZone,
  detail,
  lightbox,
  visitedZones,
  showHint,
  onSelectZone,
  onClose,
  onOpenBubble,
  onCloseBubble,
  onOpenLightbox,
  onCloseLightbox,
  onStepLightbox,
  onDismissHint,
}: OverlayProps) {
  const isFocused = activeZone !== null;
  // Les mêmes actions pour les trois pôles ; seule la fiche du pôle ouvert est transmise.
  const zoneActions = { onOpenBubble, onCloseBubble, onClose, onSelectZone, onOpenLightbox };

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      <LiquidGlassFilter />
      <Brand isHidden={isFocused} />
      <ZoneNav activeZone={activeZone} visitedZones={visitedZones} isHidden={isFocused} onSelectZone={onSelectZone} />
      {showHint && !isFocused && <FirstVisitHint onDismiss={onDismissHint} />}

      <PanneauCodaCut isOpen={activeZone === 'codacut'} detail={activeZone === 'codacut' ? detail : null} {...zoneActions} />
      <PanneauEtudes isOpen={activeZone === 'etudes'} detail={activeZone === 'etudes' ? detail : null} {...zoneActions} />
      <PanneauPerso isOpen={activeZone === 'perso'} detail={activeZone === 'perso' ? detail : null} {...zoneActions} />

      <Lightbox state={lightbox} onClose={onCloseLightbox} onStep={onStepLightbox} />
    </div>
  );
}

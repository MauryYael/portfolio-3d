import type { IconName } from '../components/ui/Icon';
import type { Zone } from './zone';

export type OrbVisual =
  | { kind: 'icon'; icon: IconName }
  | { kind: 'logo'; src: string; alt: string; tone: 'light' | 'dark' }
  | { kind: 'photo'; src: string; alt: string; position?: string }
  | { kind: 'document' }
  | { kind: 'logos'; items: { src: string; tone: 'light' | 'dark' }[] };

export interface Bubble {
  id: string;
  label: string;
  side: 'left' | 'right';
  size: 'xl' | 'lg' | 'md' | 'sm';
  visual: OrbVisual;
}

export interface DetailState {
  bubbleId: string;
  itemId: string | null;
  isOpen: boolean;
}

// les props communes aux 3 panneaux
export interface ZoneViewProps {
  isOpen: boolean;
  detail: DetailState | null;
  onOpenBubble: (bubbleId: string, itemId?: string | null) => void;
  onCloseBubble: () => void;
  onClose: () => void;
  onSelectZone: (zone: Zone) => void;
}

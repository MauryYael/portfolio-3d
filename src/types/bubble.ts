import type { IconName } from '../components/ui/Icon';
import type { Zone } from './zone';

/** Ce qu'on voit dans le disque d'une bulle de la constellation. */
export type OrbVisual =
  | { kind: 'icon'; icon: IconName }
  /** Logo posé sur un disque clair (ou sombre pour un logo blanc). */
  | { kind: 'logo'; src: string; alt: string; tone: 'light' | 'dark' }
  /** Photo plein disque, sous une lentille de verre. */
  | { kind: 'photo'; src: string; alt: string; position?: string }
  /** Miniature d'un document (le CV). */
  | { kind: 'document' }
  /** Plusieurs logos en couronne : la bulle commune des projets clients. */
  | { kind: 'logos'; items: { src: string; tone: 'light' | 'dark' }[] };

/** Une bulle de la constellation : elle s'ouvre en grande fiche au clic. */
export interface Bubble {
  id: string;
  label: string;
  side: 'left' | 'right';
  size: 'xl' | 'lg' | 'md' | 'sm';
  visual: OrbVisual;
}

/** Fiche ouverte : on garde l'identifiant à la fermeture pour que l'animation de sortie se joue. */
export interface DetailState {
  bubbleId: string;
  /** Élément choisi à l'intérieur de la fiche (un projet client), ou `null` pour la vue d'ensemble. */
  itemId: string | null;
  isOpen: boolean;
}

/** Une image de la visionneuse. `page` : capture de site, haute, à faire défiler. */
export interface GalleryImage {
  src: string;
  alt: string;
  caption: string;
  kind: 'photo' | 'page';
}

export interface LightboxState {
  images: GalleryImage[];
  index: number;
}

/** Ce que reçoit la vue d'un pôle : son ouverture, sa fiche et les actions remontées vers App. */
export interface ZoneViewProps {
  isOpen: boolean;
  detail: DetailState | null;
  /** Ouvre une bulle, et au besoin un élément précis à l'intérieur (un projet client). */
  onOpenBubble: (bubbleId: string, itemId?: string | null) => void;
  onCloseBubble: () => void;
  onClose: () => void;
  onSelectZone: (zone: Zone) => void;
  onOpenLightbox: (images: GalleryImage[], index: number) => void;
}

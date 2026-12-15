import type { Bubble } from '../types/bubble';
import type { Zone } from '../types/zone';
import { CLIENT_PROJECTS } from './codacut';
import { MONTAGE, PASSIONS } from './perso';

/** La bulle commune des projets clients du Pôle CodaCut. */
export const PROJECTS_BUBBLE_ID = 'projets';

const CONTACT: Bubble = {
  id: 'contact',
  label: 'Contact',
  side: 'right',
  size: 'sm',
  visual: { kind: 'icon', icon: 'mail' },
};

/**
 * Les bulles de chaque pôle, dans l'ordre de la constellation :
 * celles de gauche de haut en bas, puis celles de droite.
 */
export const BUBBLES: Record<Zone, Bubble[]> = {
  codacut: [
    {
      id: 'agence',
      label: 'L’agence',
      side: 'left',
      size: 'lg',
      visual: { kind: 'logo', src: '/brand/codacut-mark.webp', alt: 'Logo CodaCut', tone: 'light' },
    },
    { id: 'services', label: 'Ce que je fais', side: 'left', size: 'md', visual: { kind: 'icon', icon: 'layout' } },
    {
      // Une seule bulle pour tous les projets : ses logos sont dérivés de la liste des projets.
      id: PROJECTS_BUBBLE_ID,
      label: 'Projets clients',
      side: 'right',
      size: 'xl',
      visual: {
        kind: 'logos',
        items: CLIENT_PROJECTS.map((project) => ({ src: project.logo, tone: project.logoTone })),
      },
    },
    { id: 'technologies', label: 'Technologies', side: 'right', size: 'md', visual: { kind: 'icon', icon: 'layers' } },
    CONTACT,
  ],
  etudes: [
    { id: 'diplomes', label: 'Diplômes', side: 'left', size: 'lg', visual: { kind: 'icon', icon: 'award' } },
    { id: 'parcours', label: 'Parcours', side: 'left', size: 'md', visual: { kind: 'icon', icon: 'route' } },
    { id: 'cv', label: 'Mon CV', side: 'left', size: 'md', visual: { kind: 'document' } },
    { id: 'competences', label: 'Compétences', side: 'right', size: 'md', visual: { kind: 'icon', icon: 'code' } },
    { id: 'cyber', label: 'Cybersécurité', side: 'right', size: 'md', visual: { kind: 'icon', icon: 'lock' } },
    CONTACT,
  ],
  perso: [
    ...PASSIONS.map((passion): Bubble => ({
      id: passion.id,
      label: passion.title,
      side: 'left',
      size: 'lg',
      visual: { kind: 'photo', src: passion.image, alt: passion.imageAlt, position: passion.imagePosition },
    })),
    {
      id: 'montage',
      label: MONTAGE.title,
      side: 'right',
      size: 'lg',
      visual: { kind: 'photo', src: MONTAGE.image, alt: MONTAGE.imageAlt },
    },
    { id: 'github', label: 'Projets GitHub', side: 'right', size: 'md', visual: { kind: 'icon', icon: 'github' } },
    CONTACT,
  ],
};

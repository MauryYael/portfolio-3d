import type { BubbleContent } from '../types/content'
import type { Zone } from '../types/zone'

const CONTACT: BubbleContent = {
  id: 'contact',
  title: 'Contact',
  icon: 'mail',
  items: ['contact@codacut.fr', 'codacut.fr', 'Instagram : @codacut.fr', 'GitHub : MauryYael'],
}

export const ZONE_CONTENT: Record<Zone, BubbleContent[]> = {
  codacut: [
    { id: 'agence', title: "L'agence", icon: 'briefcase', text: '…' },
    {
      id: 'services',
      title: 'Ce que je fais',
      icon: 'layout',
      items: ['Sites vitrines', 'Applications web sur mesure', 'Boutiques en ligne', 'Refonte et maintenance'],
    },
    { id: 'projets', title: 'Projets clients', icon: 'window', text: '…' },
    { id: 'technologies', title: 'Technologies', icon: 'layers', tags: ['React', 'TypeScript', 'Tailwind', 'PHP'] },
    CONTACT,
  ],
  etudes: [
    { id: 'diplomes', title: 'Diplômes', icon: 'award', items: ['…'] },
    { id: 'parcours', title: 'Parcours', icon: 'route', text: '…' },
    { id: 'cv', title: 'Mon CV', icon: 'file', text: '…' },
    { id: 'competences', title: 'Compétences', icon: 'code', tags: ['C', 'Python', 'SQL', 'Linux'] },
    { id: 'cyber', title: 'Cybersécurité', icon: 'lock', text: '…' },
    { id: 'ce-site', title: 'Ce site', icon: 'info', text: '…' },
    CONTACT,
  ],
  perso: [
    { id: 'moto', title: 'Moto', icon: 'bike', text: '…' },
    { id: 'surf', title: 'Surf', icon: 'waves', text: '…' },
    { id: 'montage', title: 'Montage vidéo', icon: 'film', text: '…' },
    { id: 'github', title: 'Projets GitHub', icon: 'github', text: '…' },
    CONTACT,
  ],
}

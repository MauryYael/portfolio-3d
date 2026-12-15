import type { Fact, MethodStep, Service, TagGroup } from '../types/content';

// Textes repris de codacut.fr et des projets réels. À relire avant la mise en ligne.

export const AGENCY = {
  logo: '/brand/codacut-logo.webp',
  portrait: '/brand/yael.jpg',
  owner: 'Yael Maury',
  role: 'Étudiant en développement web à Ajaccio',
  intro:
    'CodaCut, c’est mon auto-entreprise. Je conçois, je code et je livre moi-même des sites et des outils web pour les commerces et les associations de Corse.',
  site: { url: 'https://codacut.fr', domain: 'codacut.fr' },
};

export const AGENCY_FACTS: Fact[] = [
  { id: 'lieu', icon: 'pin', label: 'Ajaccio, partout en Corse' },
  { id: 'contact', icon: 'user', label: 'Un seul interlocuteur' },
  { id: 'delai', icon: 'clock', label: 'En ligne en 7 à 14 jours' },
];

export const METHOD: MethodStep[] = [
  { id: 'echange', when: 'J+0', title: 'Échange', description: 'Nous parlons de l’activité, pas de technique.' },
  { id: 'maquette', when: 'J+3', title: 'Maquette', description: 'Le site se découvre avant d’être développé.' },
  { id: 'dev', when: 'J+7', title: 'Développement', description: 'Je développe, avec un point à mi-parcours.' },
  { id: 'ligne', when: 'J+14', title: 'Mise en ligne', description: 'Puis l’hébergement et le suivi.' },
];

export const SERVICES: Service[] = [
  {
    id: 'vitrines',
    icon: 'layout',
    title: 'Sites vitrines',
    description: 'Une page ou plusieurs, pour les restaurants et les artisans : carte, horaires, galerie, contact.',
    example: { label: 'Stella di Lava', projectId: 'stella-di-lava' },
  },
  {
    id: 'applications',
    icon: 'window',
    title: 'Applications web',
    description:
      'Des outils d’entreprise sur mesure, comme Artefact : saisie sur téléphone, validation par un administrateur, tableau de bord et export des données.',
    example: { label: 'Artefact', projectId: 'artefact' },
  },
  {
    id: 'boutiques',
    icon: 'bag',
    title: 'Boutiques en ligne',
    description: 'Une page d’accueil qui vend, des collections claires et des outils pour guider l’acheteur.',
    example: { label: 'RPM Racing', projectId: 'rpm-racing' },
  },
  {
    id: 'suivi',
    icon: 'wrench',
    title: 'Refonte et maintenance',
    description: 'Reprendre un site existant, le moderniser, puis le tenir à jour dans la durée.',
    example: { label: 'Festival Sirocco', projectId: 'sirocco' },
  },
];


export const TECHNOLOGIES: TagGroup[] = [
  { id: 'interface', title: 'Interface', tags: ['React', 'TypeScript', 'Tailwind CSS', 'Astro'] },
  { id: 'serveur', title: 'Serveur', tags: ['PHP'] },
  { id: 'plateformes', title: 'Plateformes', tags: ['Shopify', 'WordPress'] },
  { id: 'outils', title: 'Outils', tags: ['Vite', 'Git'] },
];

import type { ClientProject, Fact, MethodStep, Service, TagGroup } from '../types/content';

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

export const CLIENT_PROJECTS: ClientProject[] = [
  {
    id: 'stella-di-lava',
    name: 'Stella di Lava',
    kind: 'Site vitrine',
    context: 'Paillote, golfe de Lava',
    status: 'En ligne',
    logo: '/clients/stella-di-lava-logo.webp',
    // Logo doré, pensé pour un fond sombre.
    logoTone: 'dark',
    preview: '/clients/stella-di-lava.webp',
    summary: 'Une paillote sans aucun site. Aujourd’hui, sa carte est en ligne, en français et en anglais.',
    beforeLabel: 'Avant',
    before: 'Aucun site.',
    done: [
      'Un site en français et en anglais',
      'Une carte interactive, avec les plats végétariens et les allergènes signalés',
      'Les plats signature et une galerie photo',
      'Les avis Google affichés, avec un lien pour en laisser',
      'Les textes rédigés et traduits, le nom de domaine et l’hébergement gérés',
    ],
    tags: ['HTML', 'CSS', 'JavaScript', 'Bilingue'],
    site: { url: 'https://stelladilava.fr', domain: 'stelladilava.fr' },
  },
  {
    id: 'artefact',
    name: 'Artefact',
    kind: 'Application web',
    context: 'Association, vallée du Prunelli',
    status: 'En ligne',
    logo: '/clients/artefact-logo.webp',
    logoTone: 'light',
    preview: '/clients/artefact.webp',
    summary: 'Des fiches papier remplacées par une saisie sur téléphone, géolocalisée, avec photos.',
    beforeLabel: 'Avant',
    before: 'Des fiches papier remplies sur le terrain, puis ressaisies.',
    done: [
      'Des formulaires de saisie par type de vestige : moulins, aires à battre, canaux',
      'La géolocalisation du vestige depuis le téléphone',
      'L’envoi de photos depuis le terrain',
      'La validation de chaque saisie par un administrateur',
      'Un tableau de bord et l’export des données pour les chercheurs',
    ],
    tags: ['PHP', 'Sur mesure', 'Mobile'],
    site: { url: 'https://artefact-corse.fr', domain: 'artefact-corse.fr' },
    note: 'Projet soutenu par la Collectivité de Corse.',
  },
  {
    id: 'rpm-racing',
    name: 'RPM Racing',
    kind: 'Boutique en ligne',
    context: 'Pièces de freinage pour motos 50 et 125 cc',
    status: 'En ligne',
    logo: '/clients/rpm-racing-logo.webp',
    logoTone: 'dark',
    preview: '/clients/rpm-racing.webp',
    summary: 'Trouver les pièces compatibles avec sa moto en trois choix : marque, modèle, année.',
    beforeLabel: 'Le besoin',
    before: 'Aider chaque client à trouver les pièces qui se montent sur sa moto.',
    done: [
      'La page d’accueil refaite',
      'Des collections réorganisées, de 14 à 9',
      'Un sélecteur de compatibilité par marque, modèle et année, avec 117 motos',
      'Un tutoriel pour que le gérant ajoute seul une moto ou un produit',
    ],
    tags: ['Shopify', 'Liquid', 'E-commerce'],
    site: { url: 'https://rpmracing.fr', domain: 'rpmracing.fr' },
  },
  {
    id: 'sirocco',
    name: 'Festival Sirocco',
    kind: 'Maintenance',
    context: 'Festival des cinémas arabes, Corse',
    status: 'En ligne',
    logo: '/clients/sirocco-logo.webp',
    logoTone: 'light',
    preview: '/clients/sirocco.webp',
    summary: 'Je tiens à jour le site du festival et je prépare chaque nouvelle édition.',
    beforeLabel: 'Le besoin',
    before: 'Reprendre le suivi d’un site WordPress existant.',
    done: [
      'Les mentions légales et la politique de confidentialité',
      'Un nouveau pied de page et une icône de site',
      'La mise en ligne de l’édition 2026 : page du festival, menus et accueil',
    ],
    tags: ['WordPress', 'Elementor', 'Maintenance'],
    site: { url: 'https://www.sirocco-festival.fr', domain: 'sirocco-festival.fr' },
  },
  {
    id: 'stemic',
    name: 'Stemic',
    kind: 'Refonte de site',
    context: 'Logiciel de cartes sémantiques',
    status: 'En ligne',
    logo: '/clients/stemic-logo.svg',
    logoTone: 'light',
    preview: '/clients/stemic.webp',
    summary: 'La refonte du site de présentation d’un logiciel, en français et en anglais.',
    beforeLabel: 'Le besoin',
    before: 'Moderniser le site de présentation, sans toucher au logiciel.',
    done: [
      '17 pages redessinées, en français et en anglais',
      'La langue de l’appareil détectée à l’arrivée',
      'Les retours du client intégrés par séries de propositions',
    ],
    tags: ['Astro', 'Tailwind CSS', 'Bilingue'],
    site: { url: 'https://stemic.omara.fr', domain: 'stemic.omara.fr' },
  },
];

export const TECHNOLOGIES: TagGroup[] = [
  { id: 'interface', title: 'Interface', tags: ['React', 'TypeScript', 'Tailwind CSS', 'Astro'] },
  { id: 'serveur', title: 'Serveur', tags: ['PHP'] },
  { id: 'plateformes', title: 'Plateformes', tags: ['Shopify', 'WordPress'] },
  { id: 'outils', title: 'Outils', tags: ['Vite', 'Git'] },
];

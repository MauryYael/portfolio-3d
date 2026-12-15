import type { Diploma, TagGroup, TimelineStep } from '../types/content';

// Diplômes, certification et parcours fournis par Yael (bac, bachelor, certificat CyberV).
// Une entrée à compléter plus tard peut porter isPlaceholder: true (affichée en pointillés).

export const DIPLOMAS: Diploma[] = [
  {
    id: 'bachelor',
    title: 'Bachelor Développement informatique, Cybersécurité et IA',
    place: 'École Mira, Ajaccio',
    period: 'En cours',
    isPlaceholder: false,
  },
  {
    id: 'bac',
    title: 'Bac Maths et Physique-chimie',
    place: 'Lycée Laetitia Bonaparte, Ajaccio. Mention Assez bien',
    period: '2025',
    isPlaceholder: false,
  },
];

export const CERTIFICATIONS: Diploma[] = [
  {
    id: 'osint-cti',
    title: 'Bootcamp OSINT & CTI',
    place: 'Association CyberV, 5 semaines',
    period: 'Été 2026',
    isPlaceholder: false,
  },
];

export const TIMELINE: TimelineStep[] = [
  {
    id: 'codacut',
    period: 'Aujourd’hui',
    title: 'CodaCut',
    place: 'Auto-entreprise',
    description: 'Premiers clients, premiers sites et outils en production.',
    isCurrent: true,
  },
  {
    id: 'bachelor',
    period: 'Depuis 2025',
    title: '2e année de Bachelor Développement informatique, Cybersécurité et IA',
    place: 'École Mira, Ajaccio',
    description: 'Ce portfolio valide l’UE de React.',
    isCurrent: true,
  },
];

export const CV = {
  file: '/perso/cv.pdf',
  owner: 'Yael Maury',
  /** Le vrai CV, adresse et téléphone floutés (le texte en a été retiré du PDF). */
  isPlaceholder: false,
};

export const SKILLS: TagGroup[] = [
  { id: 'langages', title: 'Langages', tags: ['C', 'Python', 'SQL', 'Bash'] },
  { id: 'web', title: 'Web', tags: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'PHP'] },
  { id: 'systemes', title: 'Systèmes et cyber', tags: ['Linux', 'Réseau', 'OSINT'] },
  { id: 'video', title: 'Vidéo', tags: ['Montage vidéo', 'Motion design'] },
];

export const CYBER = {
  intro:
    'En parallèle du développement web, je me forme à la cybersécurité : comprendre comment un système tombe pour mieux le protéger.',
  points: [
    'Linux au quotidien : droits, services, journaux',
    'Les bases du réseau : ports, protocoles, pare-feu',
    'Les failles web les plus courantes (OWASP Top 10)',
  ],
};

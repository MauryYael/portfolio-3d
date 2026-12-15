import type { Passion } from '../types/content';

// Les images de la moto, du surf et du montage sont les vraies (public/perso/*.webp, originaux
// dans images-originales/perso/). Pour en changer une : la déposer dans public/perso/, puis
// changer le chemin `image` ci-dessous. Reste à compléter : le détail de la formation Editing 360.

export const PASSIONS: Passion[] = [
  {
    id: 'moto',
    title: 'La moto',
    subtitle: 'Kawasaki Z650',
    description: 'Passionné de moto depuis ma première 50 cc, à 15 ans.',
    facts: ['649 cm³', 'Bicylindre', '68 ch'],
    image: '/perso/moto.webp',
    imageAlt: 'Ma Kawasaki Z650 verte, garée sur une route de montagne',
    // Photo en hauteur : le cadre 4/3 descend sur la moto plutôt que sur le ciel.
    imagePosition: 'center 85%',
    isPlaceholder: false,
  },
  {
    id: 'surf',
    title: 'Le surf',
    subtitle: 'Planche et vagues',
    description: 'Passionné de surf depuis tout petit.',
    facts: [],
    image: '/perso/surf.webp',
    imageAlt: 'Moi sur la plage, planche sous le bras, face aux vagues',
    isPlaceholder: false,
  },
];

export const MONTAGE = {
  title: 'Montage vidéo',
  subtitle: 'Le « Cut » de CodaCut',
  description: 'Passionné de montage vidéo depuis des années.',
  image: '/perso/montage.webp',
  imageAlt: 'Un de mes montages en cours dans Premiere Pro',
  isPlaceholder: false,
  training: {
    title: 'Formation Editing 360',
    // D'après editing-360.com (lu le 15/12/2026) : plateforme en ligne de montage vidéo,
    // motion design et sound design. L'année de la formation n'y figure pas.
    description: 'Formation en ligne : montage sur Premiere Pro, motion design sur After Effects et sound design.',
    isPlaceholder: false,
  },
};

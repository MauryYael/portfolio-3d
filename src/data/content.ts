import type { BubbleContent } from '../types/content'
import type { Zone } from '../types/zone'

const CONTACT: BubbleContent = {
  id: 'contact',
  title: 'Contact',
  icon: 'mail',
  items: [
    'contact@codacut.fr',
    'codacut.fr',
    'LinkedIn : Yael Maury',
    'Instagram : @codacut.fr',
    'GitHub : MauryYael',
  ],
}

export const ZONE_CONTENT: Record<Zone, BubbleContent[]> = {
  codacut: [
    {
      id: 'agence',
      title: "L'agence",
      icon: 'briefcase',
      text: 'CodaCut, c’est mon auto-entreprise. Je conçois, je code et je livre moi-même des sites et des outils web pour les commerces et les associations de Corse.',
      items: ['Ajaccio, partout en Corse', 'Un seul interlocuteur', 'En ligne en 7 à 14 jours'],
    },
    {
      id: 'services',
      title: 'Ce que je fais',
      icon: 'layout',
      items: [
        'Sites vitrines, pour les restaurants et les artisans',
        'Applications web sur mesure, comme Artefact',
        'Boutiques en ligne',
        'Refonte et maintenance de sites existants',
      ],
    },
    { id: 'projets', title: 'Projets clients', icon: 'window' },
    {
      id: 'technologies',
      title: 'Technologies',
      icon: 'layers',
      tags: ['React', 'TypeScript', 'Tailwind CSS', 'Astro', 'PHP', 'Shopify', 'WordPress', 'Vite', 'Git'],
    },
    CONTACT,
  ],
  etudes: [
    {
      id: 'diplomes',
      title: 'Diplômes',
      icon: 'award',
      items: [
        'Bachelor Développement informatique, Cybersécurité et IA, École Mira, Ajaccio (en cours)',
        'Bac Maths et Physique-chimie, Lycée Laetitia Bonaparte, Ajaccio (2025, mention Assez bien)',
        'Bootcamp OSINT & CTI, association CyberV, 5 semaines (été 2026)',
      ],
    },
    {
      id: 'parcours',
      title: 'Parcours',
      icon: 'route',
      items: [
        'Depuis 2025 : Bachelor à l’École Mira, aujourd’hui en 2e année. Ce portfolio valide l’UE de React.',
        'Aujourd’hui : CodaCut, mon auto-entreprise. Premiers clients, premiers sites et outils en production.',
      ],
    },
    {
      id: 'cv',
      title: 'Mon CV',
      icon: 'file',
      text: 'Mon CV à jour, adresse et téléphone masqués.',
      link: { label: 'Ouvrir mon CV', href: '/perso/cv.pdf' },
    },
    {
      id: 'competences',
      title: 'Compétences',
      icon: 'code',
      tags: ['C', 'Python', 'SQL', 'Bash', 'HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'PHP', 'Linux', 'Réseau', 'OSINT'],
    },
    {
      id: 'cyber',
      title: 'Cybersécurité',
      icon: 'lock',
      text: 'En parallèle du développement web, je me forme à la cybersécurité : comprendre comment un système tombe pour mieux le protéger.',
      items: [
        'Linux au quotidien : droits, services, journaux',
        'Les bases du réseau : ports, protocoles, pare-feu',
        'Les failles web les plus courantes (OWASP Top 10)',
      ],
    },
    CONTACT,
  ],
  perso: [
    {
      id: 'moto',
      title: 'Moto',
      icon: 'bike',
      text: 'Passionné de moto depuis ma première 50 cc, à 15 ans. Aujourd’hui, je roule en Kawasaki Z650.',
      tags: ['649 cm³', 'Bicylindre', '68 ch'],
      image: { src: '/perso/moto.webp', alt: 'Ma Kawasaki Z650 verte, garée sur une route de montagne' },
    },
    {
      id: 'surf',
      title: 'Surf',
      icon: 'waves',
      text: 'Passionné de surf depuis tout petit.',
      image: { src: '/perso/surf.webp', alt: 'Moi sur la plage, planche sous le bras, face aux vagues' },
    },
    {
      id: 'montage',
      title: 'Montage vidéo',
      icon: 'film',
      text: 'Passionné de montage vidéo depuis des années : c’est le « Cut » de CodaCut.',
      items: ['Formation Editing 360 : montage sur Premiere Pro, motion design sur After Effects et sound design'],
      image: { src: '/perso/montage.webp', alt: 'Un de mes montages en cours dans Premiere Pro' },
    },
    { id: 'github', title: 'Projets GitHub', icon: 'github', text: 'Mes dépôts publics, lus en direct sur GitHub.' },
    CONTACT,
  ],
}

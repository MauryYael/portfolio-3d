import type { ContactLink } from '../types/content';
import type { Zone } from '../types/zone';

/** Liens repris de codacut.fr, plus mon profil LinkedIn. */
export const CONTACT_LINKS: ContactLink[] = [
  { id: 'mail', icon: 'mail', label: 'E-mail', value: 'contact@codacut.fr', href: 'mailto:contact@codacut.fr' },
  { id: 'site', icon: 'globe', label: 'Site', value: 'codacut.fr', href: 'https://codacut.fr' },
  {
    id: 'linkedin',
    icon: 'linkedin',
    label: 'LinkedIn',
    value: 'Yael Maury',
    href: 'https://www.linkedin.com/in/yael-maury-48465a36a',
  },
  {
    id: 'instagram',
    icon: 'instagram',
    label: 'Instagram',
    value: '@codacut.fr',
    href: 'https://www.instagram.com/codacut.fr/',
  },
  { id: 'github', icon: 'github', label: 'GitHub', value: 'MauryYael', href: 'https://github.com/MauryYael' },
];

/** La même bulle Contact dans chaque pôle, avec une accroche qui lui est propre. */
export const CONTACT_INTRO: Record<Zone, string> = {
  codacut: 'Un projet de site ou d’outil web ? Écrivez-moi, je réponds vite.',
  etudes: 'Une question sur mon parcours ou une proposition de stage ? Écrivez-moi.',
  perso: 'Envie d’échanger sur un projet, une balade ou une session ? Écrivez-moi.',
};

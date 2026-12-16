import type { Zone, ZoneInfo } from '../types/zone'

export const ZONES: readonly Zone[] = ['codacut', 'etudes', 'perso']

// infos de chaque pôle : titre, couleur, icône
export const ZONE_INFO: Record<Zone, ZoneInfo> = {
  codacut: {
    id: 'codacut',
    title: 'Le Pôle CodaCut',
    shortTitle: 'Pôle CodaCut',
    subtitle: 'Projets pro',
    icon: 'briefcase',
    color: '#0270e1',
    bgClass: 'bg-codacut',
    softBgClass: 'bg-codacut/15',
    textClass: 'text-codacut',
  },
  etudes: {
    id: 'etudes',
    title: 'Le Pôle Études',
    shortTitle: 'Pôle Études',
    subtitle: 'Formation',
    icon: 'graduation',
    color: '#e8791a',
    bgClass: 'bg-etudes',
    softBgClass: 'bg-etudes/15',
    textClass: 'text-etudes',
  },
  perso: {
    id: 'perso',
    title: 'Le Pôle Perso',
    shortTitle: 'Pôle Perso',
    subtitle: 'Passions et projets',
    icon: 'waves',
    color: '#12a594',
    bgClass: 'bg-perso',
    softBgClass: 'bg-perso/15',
    textClass: 'text-perso',
  },
}

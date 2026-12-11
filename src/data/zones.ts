import type { Zone, ZoneInfo } from '../types/zone'

export const ZONES: readonly Zone[] = ['codacut', 'etudes', 'perso']

export const ZONE_INFO: Record<Zone, ZoneInfo> = {
  codacut: {
    id: 'codacut',
    title: 'Le Pôle Pro',
    shortTitle: 'Pôle pro',
    subtitle: 'Projets pro',
  },
  etudes: {
    id: 'etudes',
    title: 'Le Pôle Apprentissage',
    shortTitle: 'Pôle études',
    subtitle: 'Études',
  },
  perso: {
    id: 'perso',
    title: 'Le Pôle Personnel',
    shortTitle: 'Pôle perso',
    subtitle: 'Projets perso',
  },
}

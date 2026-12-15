import type { Zone, ZoneInfo } from '../types/zone'

export const ZONES: readonly Zone[] = ['codacut', 'etudes', 'perso']

export const ZONE_INFO: Record<Zone, ZoneInfo> = {
  codacut: {
    id: 'codacut',
    title: 'Le Pôle CodaCut',
    shortTitle: 'Pôle CodaCut',
    subtitle: 'Projets pro',
  },
  etudes: {
    id: 'etudes',
    title: 'Le Pôle Études',
    shortTitle: 'Pôle Études',
    subtitle: 'Formation',
  },
  perso: {
    id: 'perso',
    title: 'Le Pôle Perso',
    shortTitle: 'Pôle Perso',
    subtitle: 'Passions et projets',
  },
}

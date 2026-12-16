import type { IconName } from '../components/ui/Icon'

// les 3 pôles, une faute de frappe et typescript râle
export type Zone = 'codacut' | 'etudes' | 'perso'

export interface ZoneInfo {
  id: Zone
  title: string
  shortTitle: string
  subtitle: string
  icon: IconName
  color: string
  bgClass: string
  softBgClass: string
  textClass: string
}

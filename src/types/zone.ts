import type { IconName } from '../components/ui/Icon'

export type Zone = 'codacut' | 'etudes' | 'perso'

export interface ZoneInfo {
  id: Zone
  title: string
  shortTitle: string
  subtitle: string
  icon: IconName
  /** Couleur du pôle dans l'interface (variable CSS --zone des bulles). */
  color: string
  /** Classes Tailwind écrites en entier pour que Tailwind les détecte. */
  bgClass: string
  softBgClass: string
  textClass: string
}

import type { IconName } from '../components/ui/Icon'

export interface BubbleContent {
  id: string
  title: string
  icon: IconName
  text?: string
  items?: string[]
  tags?: string[]
}

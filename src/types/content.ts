import type { IconName } from '../components/ui/Icon'

export interface BubbleContent {
  id: string
  title: string
  icon: IconName
  text?: string
  items?: string[]
  tags?: string[]
  image?: { src: string; alt: string }
  link?: { label: string; href: string }
}

export interface ClientProject {
  id: string
  name: string
  kind: string
  context: string
  status: 'En ligne' | 'En cours'
  logo: string
  logoTone: 'light' | 'dark'
  preview: string
  summary: string
  done: string[]
  tags: string[]
  site?: { url: string; domain: string }
}

export interface BubbleContent {
  id: string
  title: string
  icon: IconName
  text?: string
  items?: string[]
  tags?: string[]
  image?: { src: string; alt: string }
  link?: { label: string; href: string }
}

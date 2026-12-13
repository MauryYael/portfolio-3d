import type { BubbleContent } from '../../types/content'
import { Icon } from './Icon'

interface OrbProps {
  bubble: BubbleContent
  isActive: boolean
  onOpen: (bubbleId: string) => void
}

export function Orb({ bubble, isActive, onOpen }: OrbProps) {
  return (
    <button type="button" className="orb" onClick={() => onOpen(bubble.id)} aria-pressed={isActive}>
      <span className="orb-disc">
        <span className="lg-layer lg-shadow" aria-hidden="true" />
        <span className="lg-layer lg-backdrop" aria-hidden="true" />
        <span className="lg-layer lg-tint" aria-hidden="true" />
        <Icon name={bubble.icon} className="orb-icon" />
      </span>
      <span className="orb-label">{bubble.title}</span>
    </button>
  )
}

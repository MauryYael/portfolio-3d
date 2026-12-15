import { ZONE_CONTENT } from '../../data/content'
import type { Zone } from '../../types/zone'
import { Bubble } from './Bubble'
import { Orb } from './Orb'
import { TagList } from './TagList'
import { ProjectList } from './ProjectList'
import { GithubRepos } from './GithubRepos'
import { Icon } from './Icon'

interface ZonePanelProps {
  zone: Zone
  openBubbleId: string | null
  onOpenBubble: (bubbleId: string) => void
  onCloseBubble: () => void
}

export function ZonePanel({ zone, openBubbleId, onOpenBubble, onCloseBubble }: ZonePanelProps) {
  const bubbles = ZONE_CONTENT[zone]
  const openBubble = bubbles.find((bubble) => bubble.id === openBubbleId)

  return (
    <div data-zone={zone} data-detail={openBubble !== undefined} className="pole-view">
      <ul className="constellation">
        {bubbles.map((bubble) => (
          <li key={bubble.id}>
            <Orb bubble={bubble} isActive={bubble.id === openBubbleId} onOpen={onOpenBubble} />
          </li>
        ))}
      </ul>

      {openBubble && (
        <div className="fiche">
          <Bubble title={openBubble.title}>
            <div className="space-y-3">
              {openBubble.image && (
                <div className="photo-frame">
                  <img src={openBubble.image.src} alt={openBubble.image.alt} />
                </div>
              )}
              {openBubble.text && <p className="text-sm leading-relaxed text-ink/80">{openBubble.text}</p>}

              {openBubble.items && (
                <ul className="list-disc space-y-1 pl-5 text-sm text-ink/80">
                  {openBubble.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}

              {openBubble.tags && <TagList tags={openBubble.tags} />}
              {openBubble.link && (
                <a
                  href={openBubble.link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="lg-button inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-bold text-ink"
                >
                  {openBubble.link.label}
                  <Icon name="external" className="size-3.5" />
                </a>
              )}
              {openBubble.id === 'projets' && <ProjectList />}
              {openBubble.id === 'github' && <GithubRepos />}
              <button
                type="button"
                onClick={onCloseBubble}
                className="lg-button rounded-full px-4 py-1.5 text-sm font-bold text-ink"
              >
                Fermer
              </button>
            </div>
          </Bubble>
        </div>
      )}
    </div>
  )
}
import { ZONE_CONTENT } from '../../data/content'
import type { Zone } from '../../types/zone'
import { Bubble } from './Bubble'
import { TagList } from './TagList'

interface ZonePanelProps {
  zone: Zone
}

export function ZonePanel({ zone }: ZonePanelProps) {
  const bubbles = ZONE_CONTENT[zone]

  return (
    <div className="flex w-80 flex-col gap-4">
      {bubbles.map((bubble) => (
        <Bubble key={bubble.id} title={bubble.title}>
          <div className="space-y-3">
            {bubble.text && <p className="text-sm leading-relaxed text-ink/80">{bubble.text}</p>}

            {bubble.items && (
              <ul className="list-disc space-y-1 pl-5 text-sm text-ink/80">
                {bubble.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}

            {bubble.tags && <TagList tags={bubble.tags} />}
          </div>
        </Bubble>
      ))}
    </div>
  )
}

import { ZONE_INFO, ZONES } from '../../data/zones'
import type { Zone } from '../../types/zone'
import { Icon } from './Icon'

interface ZoneHeaderProps {
  zone: Zone                           
  onSelectZone: (zone: Zone) => void   
  onClose: () => void
}

export function ZoneHeader({ zone, onSelectZone, onClose }: ZoneHeaderProps) {
  const info = ZONE_INFO[zone]
  const otherZones = ZONES.filter((other) => other !== zone)

  return (
    <header
      data-zone={zone}
      className="clay fixed top-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-3 rounded-full py-2 pr-2 pl-5 md:top-5"
    >
      <div>
        <p className="text-xs font-extrabold tracking-wider text-(--zone) uppercase">{info.subtitle}</p>
        <h2 className="font-display text-lg leading-tight font-semibold whitespace-nowrap text-ink">{info.title}</h2>
      </div>


      {otherZones.map((other) => (
        <button
          key={other}
          type="button"
          onClick={() => onSelectZone(other)}
          className="hidden rounded-full px-3 py-1.5 text-sm font-bold whitespace-nowrap text-ink/70 hover:bg-base-200 md:block"
        >
          {ZONE_INFO[other].shortTitle}
        </button>
      ))}

      <button
        type="button"
        onClick={onClose}
        aria-label="Revenir à l'île"
        className="grid size-9 place-items-center rounded-full bg-base-200 text-ink hover:bg-base-300"
      >
        <Icon name="x" className="size-4" />
      </button>
    </header>
  )
}
import {ZONE_INFO, ZONES} from '../../data/zones'
import type {Zone} from '../../types/zone'
import { Icon } from './Icon'

interface ZoneNavProps{
    activeZone: Zone | null
    visitedZones: Zone[]
    onSelectZone: (zone: Zone) => void
}

export function ZoneNav({activeZone,visitedZones,onSelectZone}: ZoneNavProps){
    const visitedCount = visitedZones.length
    return (
        <nav aria-label="Pôles du portfolio" className="clay absolute bottom-3 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1 rounded-[1.6rem] p-1.5 md:bottom-5 md:flex-row md:gap-2 md:p-2">
            <p aria-live="polite" className="px-3 pt-1 text-xs font-bold whitespace-nowrap text-ink md:pt-0">{visitedCount}/{ZONES.length} explorés</p>
            <ul className="flex gap-1">
                {ZONES.map((zone)=>(
                    <li key={zone}>
                        <button type="button" onClick={()=> onSelectZone(zone)} aria-current={activeZone === zone ? 'true' : undefined} className={`flex items-center gap-1 rounded-[1.15rem] px-2 py-2 text-xs font-bold md:gap-1.5 md:px-3.5 md:text-sm whitespace-nowrap transition duration-200 ${activeZone === zone ? 'bg-primary text-primary-content' : 'text-ink/75 hover:bg-base-200'}`}>
                    {ZONE_INFO[zone].shortTitle}
                    {visitedZones.includes(zone)&&(<>
                    <Icon name="check" className="size-3.5 text-success md:size-4" />
                    <span className="sr-only">(visité)</span>
                    </>)}
                    </button>
                    </li>
                ))}
                </ul>
                </nav>
    )
}
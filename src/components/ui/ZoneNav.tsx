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
        <nav aria-label="Pôles du portfolio" className="clay absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-[1.6rem] p-1.5 md:bottom-5 md:p-2">
            <p aria-live="polite" className="px-3 text-xs font-bold whitespace-nowrap text-ink">{visitedCount}/{ZONES.length} explorés</p>
            <ul className="flex gap-1">
                {ZONES.map((zone)=>(
                    <li key={zone}>
                        <button type="button" onClick={()=> onSelectZone(zone)} aria-current={activeZone === zone ? 'true' : undefined} className={`flex items-center gap-1.5 rounded-[1.15rem] px-3.5 py-2 text-sm font-bold whitespace-nowrap transition duration-200 ${activeZone === zone ? 'bg-primary text-primary-content' : 'text-ink/75 hover:bg-base-200'}`}>
                    {ZONE_INFO[zone].shortTitle}
                    {visitedZones.includes(zone)&&(<>
                    <Icon name="check" className="size-4 text-success" />
                    <span className="sr-only">(visité)</span>
                    </>)}
                    </button>
                    </li>
                ))}
                </ul>
                </nav>
    )
}
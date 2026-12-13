import {ZONE_INFO, ZONES} from '../../data/zones'
import type {Zone} from '../../types/zone'

interface ZoneNavProps{
    activeZone: Zone | null
    onSelectZone: (zone: Zone) => void
}

export function ZoneNav({activeZone,onSelectZone}: ZoneNavProps){
    return (
        <nav aria-label="Pôles du portfolio" className="clay absolute bottom-3 left-1/2 -translate-x-1/2 rounded-[1.6rem] p-1.5 md:bottom-5 md:p-2">
            <ul className="flex gap-1">
                {ZONES.map((zone)=>(
                    <li key={zone}>
                        <button type="button" onClick={()=> onSelectZone(zone)} aria-current={activeZone === zone ? 'true' : undefined} className={`rounded-[1.15rem] px-3.5 py-2 text-sm font-bold whitespace-nowrap transition duration-200 ${activeZone === zone ? 'bg-primary text-primary-content' : 'text-ink/75 hover:bg-base-200'}`}>
                    {ZONE_INFO[zone].shortTitle}
                    </button>
                    </li>
                ))}
                </ul>
                </nav>
    )
}
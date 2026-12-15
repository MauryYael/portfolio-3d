import { ZONE_INFO, ZONES } from '../../data/zones';
import type { Zone } from '../../types/zone';
import { Icon } from './Icon';

interface ZoneNavProps {
  activeZone: Zone | null;
  visitedZones: Zone[];
  /** Pendant la visite d'une zone, le menu descend hors de l'écran. */
  isHidden: boolean;
  onSelectZone: (zone: Zone) => void;
}

/**
 * Menu HTML des zones : le site reste utilisable au clavier et sans WebGL.
 * Il appelle le même onSelectZone que les clics 3D.
 */
export function ZoneNav({ activeZone, visitedZones, isHidden, onSelectZone }: ZoneNavProps) {
  // Valeurs dérivées : calculées pendant le rendu, jamais stockées (ch. 4).
  const visitedCount = ZONES.filter((zone) => visitedZones.includes(zone)).length;
  const isComplete = visitedCount === ZONES.length;

  return (
    <nav
      aria-label="Zones de l'île"
      className={`clay pointer-events-auto absolute bottom-3 left-1/2 flex w-[calc(100%-1.5rem)] max-w-max -translate-x-1/2 items-center gap-1 rounded-[1.6rem] p-1.5 transition duration-500 md:bottom-5 md:gap-2 md:p-2 ${
        isHidden ? 'pointer-events-none translate-y-[calc(100%+2rem)] opacity-0' : ''
      }`}
    >
      <div className="flex items-center gap-1.5 pr-1 pl-2 sm:gap-2 sm:pr-2 sm:pl-3" aria-live="polite">
        <Icon name="compass" className={`size-5 ${isComplete ? 'text-success' : 'text-ink/50'}`} />
        <div className="flex flex-col">
          <span className="text-xs font-bold whitespace-nowrap text-ink">
            {visitedCount}/{ZONES.length}
            <span className="hidden sm:inline"> explorées</span>
          </span>
          <progress
            className={`progress hidden h-1.5 w-20 sm:block ${isComplete ? 'progress-success' : 'progress-primary'}`}
            value={visitedCount}
            max={ZONES.length}
          />
        </div>
      </div>

      <ul className="flex flex-1 items-center gap-1 md:gap-1.5">
        {ZONES.map((zone) => {
          const info = ZONE_INFO[zone];
          const isActive = activeZone === zone;
          const isVisited = visitedZones.includes(zone);
          return (
            <li key={zone} className="flex-1">
              <button
                type="button"
                onClick={() => onSelectZone(zone)}
                aria-current={isActive ? 'true' : undefined}
                className={`group relative flex w-full items-center justify-center gap-2 rounded-[1.15rem] px-2.5 py-2 text-sm font-bold transition duration-200 active:translate-y-px md:justify-start md:px-3.5 ${
                  isActive ? `${info.softBgClass} text-ink` : 'text-ink/75 hover:bg-base-200'
                }`}
              >
                <span
                  className={`grid size-8 shrink-0 place-items-center rounded-xl text-base-100 shadow-[inset_0_-3px_0_rgb(0_0_0/0.15)] transition group-hover:-translate-y-0.5 ${info.bgClass}`}
                >
                  <Icon name={info.icon} className="size-4" />
                </span>
                <span className="hidden whitespace-nowrap md:inline">{info.shortTitle}</span>
                <span className="sr-only md:hidden">{info.shortTitle}</span>
                {isVisited && (
                  <span className="absolute -top-1 -right-1 grid size-4.5 place-items-center rounded-full bg-success text-success-content ring-2 ring-base-100 md:static md:ring-0">
                    <Icon name="check" className="size-3" />
                    <span className="sr-only">(visitée)</span>
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

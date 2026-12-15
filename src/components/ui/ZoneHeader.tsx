import { ZONE_INFO, ZONES } from '../../data/zones';
import type { Zone } from '../../types/zone';
import { GlassBubble } from './GlassBubble';
import { Icon } from './Icon';

interface ZoneHeaderProps {
  zone: Zone;
  onSelectZone: (zone: Zone) => void;
  onClose: () => void;
}

/** La bulle-titre d'un pôle ouvert : son nom, les autres pôles et le retour à l'île. */
export function ZoneHeader({ zone, onSelectZone, onClose }: ZoneHeaderProps) {
  const info = ZONE_INFO[zone];
  // Le même identifiant que dans FocusLayout : la section du pôle est nommée par ce titre.
  const titleId = `focus-title-${zone}`;
  const otherZones = ZONES.filter((other) => other !== zone);

  return (
    <div className="absolute top-3 left-1/2 w-max max-w-[calc(100%-1.5rem)] -translate-x-1/2 md:top-5">
      <GlassBubble contentClassName="flex items-center gap-3 py-2 pr-2 pl-2">
        <span
          className={`grid size-11 shrink-0 place-items-center rounded-full text-base-100 shadow-[inset_0_-3px_0_rgb(0_0_0/0.15),inset_0_2px_0_rgb(255_255_255/0.35)] ${info.bgClass}`}
        >
          <Icon name={info.icon} className="size-5" />
        </span>
        <div className="min-w-0 pr-1">
          <p className={`text-[11px] font-extrabold tracking-wider uppercase ${info.textClass}`}>{info.subtitle}</p>
          <h2 id={titleId} className="font-display truncate text-lg leading-tight font-semibold text-ink md:text-xl">
            {info.title}
          </h2>
        </div>
        <span className="hidden h-8 w-px bg-white/60 sm:block" aria-hidden="true" />
        <div className="hidden items-center gap-1.5 sm:flex">
          {otherZones.map((other) => {
            const otherInfo = ZONE_INFO[other];
            return (
              <button
                key={other}
                type="button"
                onClick={() => onSelectZone(other)}
                className={`lg-button grid size-9 place-items-center rounded-full ${otherInfo.textClass}`}
                aria-label={`Aller au ${otherInfo.shortTitle}`}
                title={otherInfo.title}
              >
                <Icon name={otherInfo.icon} className="size-4" />
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="lg-button grid size-9 place-items-center rounded-full text-ink"
          aria-label="Revenir à la vue de l'île"
        >
          <Icon name="x" className="size-4" />
        </button>
      </GlassBubble>
    </div>
  );
}

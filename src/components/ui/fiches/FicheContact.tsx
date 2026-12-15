import { CONTACT_INTRO, CONTACT_LINKS } from '../../../data/contact';
import type { Zone } from '../../../types/zone';
import { Icon } from '../Icon';

interface FicheContactProps {
  zone: Zone;
}

/** Me joindre : la même liste de liens dans chaque pôle, avec une accroche propre au pôle. */
export function FicheContact({ zone }: FicheContactProps) {
  return (
    <div className="space-y-4">
      <p className="text-[14.5px] leading-relaxed text-ink/85">{CONTACT_INTRO[zone]}</p>
      <ul className="space-y-2">
        {CONTACT_LINKS.map((link) => (
          <li key={link.id}>
            <a
              href={link.href}
              target={link.href.startsWith('mailto:') ? undefined : '_blank'}
              rel="noopener"
              className="lg-card group flex items-center gap-3 rounded-2xl px-3.5 py-3 transition hover:-translate-y-0.5 hover:bg-white/60"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/70 text-[var(--zone)]">
                <Icon name={link.icon} className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-extrabold tracking-wider text-ink/55 uppercase">{link.label}</span>
                <span className="block truncate text-[15px] font-extrabold text-ink">{link.value}</span>
              </span>
              <Icon name="external" className="size-4 shrink-0 text-ink/35 transition group-hover:text-ink/70" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

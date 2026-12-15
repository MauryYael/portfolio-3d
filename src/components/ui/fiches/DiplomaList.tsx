import type { Diploma } from '../../../types/content';
import { Icon } from '../Icon';

interface DiplomaListProps {
  items: Diploma[];
  icon: 'graduation' | 'award';
}

/** Une liste de diplômes ou de certifications. Une entrée provisoire est en pointillés. */
export function DiplomaList({ items, icon }: DiplomaListProps) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li
          key={item.id}
          className={`flex items-center gap-3 rounded-2xl px-3.5 py-3 ${
            item.isPlaceholder ? 'border-2 border-dashed border-ink/20 text-ink/50' : 'lg-card'
          }`}
        >
          <span
            className={`grid size-11 shrink-0 place-items-center rounded-xl ${
              item.isPlaceholder ? 'bg-ink/8 text-ink/40' : 'bg-etudes text-white shadow-[inset_0_-3px_0_rgb(0_0_0/0.15)]'
            }`}
          >
            <Icon name={icon} className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className={`font-display text-[16px] leading-tight font-semibold ${item.isPlaceholder ? '' : 'text-ink'}`}>
              {item.title}
            </p>
            <p className="text-[12.5px]">{item.place}</p>
          </div>
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
              item.isPlaceholder ? 'bg-ink/8' : 'bg-etudes/15 text-etudes'
            }`}
          >
            {item.isPlaceholder ? 'À compléter' : item.period}
          </span>
        </li>
      ))}
    </ul>
  );
}

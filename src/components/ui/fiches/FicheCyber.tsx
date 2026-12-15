import { CYBER } from '../../../data/etudes';
import { FicheHeading } from '../FicheHeading';
import { Icon } from '../Icon';

/** La cybersécurité : ce que j'apprends, sans chiffres. */
export function FicheCyber() {
  return (
    <div className="space-y-4">
      <p className="text-[14.5px] leading-relaxed text-ink/85">{CYBER.intro}</p>
      <section>
        <FicheHeading>Ce que je travaille</FicheHeading>
        <ul className="space-y-2">
          {CYBER.points.map((point) => (
            <li key={point} className="lg-card flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[13.5px] font-bold text-ink/85">
              <Icon name="lock" className="size-4 shrink-0 text-etudes" />
              {point}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

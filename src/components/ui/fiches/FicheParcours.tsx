import { TIMELINE } from '../../../data/etudes';

/** Mon parcours, du plus récent au plus ancien. */
export function FicheParcours() {
  return (
    <ol className="relative ml-2 space-y-5 border-l-2 border-white/80 pl-6">
      {TIMELINE.map((step) => (
        <li key={step.id} className="relative">
          <span
            className={`absolute top-0.5 -left-[2.05rem] size-4 rounded-full ring-4 ring-white/85 ${
              step.isCurrent ? 'bg-etudes' : 'bg-white'
            }`}
            aria-hidden="true"
          />
          <p className="text-[11px] font-extrabold tracking-wider text-etudes uppercase">{step.period}</p>
          <p className="font-display text-[17px] leading-tight font-semibold text-ink">{step.title}</p>
          <p className="text-[12.5px] font-bold text-ink/55">{step.place}</p>
          <p className="mt-1 text-[13.5px] leading-snug text-ink/80">{step.description}</p>
        </li>
      ))}
    </ol>
  );
}

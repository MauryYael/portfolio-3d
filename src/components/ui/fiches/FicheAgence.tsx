import { AGENCY, AGENCY_FACTS, METHOD } from '../../../data/codacut';
import { FicheHeading } from '../FicheHeading';
import { Icon } from '../Icon';

/** L'agence CodaCut : le logo, qui je suis, mes engagements et ma méthode. */
export function FicheAgence() {
  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-white px-5 py-6 shadow-[inset_0_0_0_1px_rgb(2_112_225/0.14),0_14px_28px_-16px_rgb(2_112_225/0.55)]">
        <img
          src={AGENCY.logo}
          alt="CodaCut, développement web et montage vidéo"
          width={1100}
          height={357}
          className="mx-auto h-auto w-full max-w-[19rem]"
        />
      </div>

      <div className="flex items-center gap-4">
        <img
          src={AGENCY.portrait}
          alt={`Portrait de ${AGENCY.owner}`}
          className="size-16 shrink-0 rounded-full object-cover object-[50%_22%] ring-4 ring-white/80 brightness-125 saturate-110"
        />
        <div>
          <p className="font-display text-lg leading-tight font-semibold text-ink">{AGENCY.owner}</p>
          <p className="text-[13px] text-ink/70">{AGENCY.role}</p>
        </div>
      </div>

      <p className="text-[14.5px] leading-relaxed text-ink/85">{AGENCY.intro}</p>

      <ul className="grid gap-2 sm:grid-cols-3">
        {AGENCY_FACTS.map((fact) => (
          <li key={fact.id} className="lg-card flex items-center gap-2.5 rounded-2xl px-3 py-2.5 sm:flex-col sm:items-start sm:gap-1.5">
            <Icon name={fact.icon} className="size-5 shrink-0 text-codacut" />
            <span className="text-[13px] leading-tight font-extrabold text-ink">{fact.label}</span>
          </li>
        ))}
      </ul>

      <section>
        <FicheHeading>Ma méthode</FicheHeading>
        <ol className="grid grid-cols-2 gap-2">
          {METHOD.map((step) => (
            <li key={step.id} className="relative rounded-2xl bg-codacut/10 p-3">
              <p className="font-display text-sm font-semibold text-codacut">{step.when}</p>
              <p className="text-[13px] font-extrabold text-ink">{step.title}</p>
              <p className="mt-0.5 text-[11.5px] leading-snug text-ink/65">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <a href={AGENCY.site.url} target="_blank" rel="noopener" className="btn btn-primary btn-block rounded-full">
        Voir {AGENCY.site.domain}
        <Icon name="external" className="size-4" />
      </a>
    </div>
  );
}

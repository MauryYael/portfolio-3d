import type { ClientProject } from '../../../types/content';
import { BrowserFrame } from '../BrowserFrame';
import { FicheHeading } from '../FicheHeading';
import { Icon } from '../Icon';
import { TagList } from '../TagList';

interface FicheProjetProps {
  project: ClientProject;
  /** Rang du projet dans la liste, par exemple « 2/5 ». */
  position: string;
  /** Nom du projet suivant, pour le lien de bas de fiche. */
  nextName: string;
  onBack: () => void;
  onNext: () => void;
  /** Ouvre l'aperçu du site dans la visionneuse. */
  onExpandPreview: () => void;
}

/**
 * Le détail d'un projet client, à l'intérieur de la bulle « Projets clients » :
 * retour à la liste, aperçu du site, logo, situation de départ, travail réalisé, projet suivant.
 */
export function FicheProjet({ project, position, nextName, onBack, onNext, onExpandPreview }: FicheProjetProps) {
  const isLive = project.status === 'En ligne';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="lg-button inline-flex items-center gap-1 rounded-full py-1.5 pr-3.5 pl-2 text-[13px] font-extrabold text-ink"
        >
          <Icon name="chevron-left" className="size-4" />
          Tous les projets
        </button>
        <span className="text-xs font-extrabold text-ink/50">Projet {position}</span>
      </div>

      <BrowserFrame
        src={project.preview}
        alt={`Page d’accueil du site ${project.name}`}
        address={project.site?.domain ?? 'maquette en cours'}
        onExpand={onExpandPreview}
      />

      <div className="flex items-center gap-3">
        <span
          className={`grid size-14 shrink-0 place-items-center rounded-2xl p-2 shadow-[0_0_0_1px_rgb(16_35_42/0.08)] ${
            project.logoTone === 'dark' ? 'bg-[#0a0c10]' : 'bg-white'
          }`}
        >
          <img src={project.logo} alt={`Logo ${project.name}`} className="max-h-full max-w-full object-contain" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-extrabold text-codacut">{project.kind}</p>
          <p className="text-xs text-ink/65">{project.context}</p>
        </div>
        <span
          className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
            isLive ? 'bg-success/18 text-success' : 'bg-warning/30 text-ink/80'
          }`}
        >
          <span className={`size-1.5 rounded-full ${isLive ? 'bg-success' : 'bg-ink/50'}`} aria-hidden="true" />
          {project.status}
        </span>
      </div>

      <p className="font-display text-[17px] leading-snug font-medium text-ink">{project.summary}</p>

      <div className="lg-card rounded-2xl px-4 py-3">
        <FicheHeading>{project.beforeLabel}</FicheHeading>
        <p className="-mt-1 text-[13.5px] text-ink/80">{project.before}</p>
      </div>

      <section>
        <FicheHeading>Ce que j’ai fait</FicheHeading>
        <ul className="space-y-1.5">
          {project.done.map((item) => (
            <li key={item} className="flex gap-2 text-[13.5px] leading-snug text-ink/85">
              <Icon name="check" className="mt-0.5 size-4 shrink-0 text-codacut" />
              {item}
            </li>
          ))}
        </ul>
      </section>

      <TagList tags={project.tags} />

      {project.note && <p className="text-xs text-ink/60">{project.note}</p>}

      {project.site && (
        <a href={project.site.url} target="_blank" rel="noopener" className="btn btn-primary btn-block rounded-full">
          Voir {project.site.domain}
          <Icon name="external" className="size-4" />
        </a>
      )}

      <button
        type="button"
        onClick={onNext}
        className="project-row lg-card flex w-full items-center justify-between gap-2 rounded-2xl px-4 py-3 text-left"
      >
        <span>
          <span className="block text-[11px] font-extrabold tracking-wider text-ink/55 uppercase">Projet suivant</span>
          <span className="font-display block text-[16px] leading-tight font-semibold text-ink">{nextName}</span>
        </span>
        <Icon name="chevron-right" className="size-5 shrink-0 text-codacut" />
      </button>
    </div>
  );
}

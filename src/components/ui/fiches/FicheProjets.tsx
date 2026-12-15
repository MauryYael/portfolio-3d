import { CLIENT_PROJECTS } from '../../../data/codacut';
import { Icon } from '../Icon';

interface FicheProjetsProps {
  onSelectProject: (projectId: string) => void;
}

/** Tous les projets clients : logo, type, état et aperçu. Un clic ouvre le détail d'un projet. */
export function FicheProjets({ onSelectProject }: FicheProjetsProps) {
  return (
    <div className="space-y-3.5">
      <p className="text-[14px] leading-relaxed text-ink/80">
        {CLIENT_PROJECTS.length} projets, du site vitrine à l’application sur mesure. Choisissez-en un pour voir le
        détail.
      </p>
      <ul className="space-y-2">
        {CLIENT_PROJECTS.map((project) => {
          const isLive = project.status === 'En ligne';
          return (
            <li key={project.id}>
              <button
                type="button"
                onClick={() => onSelectProject(project.id)}
                className="project-row lg-card flex w-full items-center gap-3 rounded-2xl p-2.5 text-left"
              >
                <span
                  className={`grid size-12 shrink-0 place-items-center rounded-xl p-1.5 shadow-[0_0_0_1px_rgb(16_35_42/0.08)] ${
                    project.logoTone === 'dark' ? 'bg-[#0a0c10]' : 'bg-white'
                  }`}
                >
                  <img src={project.logo} alt="" className="max-h-full max-w-full object-contain" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="font-display block truncate text-[16px] leading-tight font-semibold text-ink">
                    {project.name}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-xs text-ink/65">
                    <span
                      className={`size-1.5 shrink-0 rounded-full ${isLive ? 'bg-success' : 'bg-warning'}`}
                      aria-hidden="true"
                    />
                    <span className="truncate">
                      {project.kind} · {project.status}
                    </span>
                  </span>
                </span>
                <span className="project-thumb hidden h-12 w-20 shrink-0 min-[380px]:block" aria-hidden="true">
                  <img src={project.preview} alt="" loading="lazy" />
                </span>
                <Icon name="chevron-right" className="size-4 shrink-0 text-ink/40" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

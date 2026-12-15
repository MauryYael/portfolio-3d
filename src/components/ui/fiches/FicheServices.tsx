import { SERVICES } from '../../../data/codacut';
import { Icon } from '../Icon';

interface FicheServicesProps {
  /** Ouvre le projet client qui illustre un service. */
  onOpenProject: (projectId: string) => void;
}

/** Ce que je fais : chaque service renvoie vers le projet client qui le montre. */
export function FicheServices({ onOpenProject }: FicheServicesProps) {
  return (
    <ul className="space-y-2.5">
      {SERVICES.map((service) => (
        <li key={service.id} className="lg-card flex gap-3.5 rounded-3xl p-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-codacut text-white shadow-[inset_0_-3px_0_rgb(0_0_0/0.16),inset_0_2px_0_rgb(255_255_255/0.3)]">
            <Icon name={service.icon} className="size-6" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-[17px] leading-tight font-semibold text-ink">{service.title}</p>
            <p className="mt-1 text-[13px] leading-snug text-ink/75">{service.description}</p>
            <button
              type="button"
              onClick={() => onOpenProject(service.example.projectId)}
              className="mt-2 inline-flex items-center gap-0.5 rounded-full text-[13px] font-extrabold text-codacut hover:underline"
            >
              Exemple : {service.example.label}
              <Icon name="chevron-right" className="size-4" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

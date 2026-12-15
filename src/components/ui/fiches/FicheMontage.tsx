import { MONTAGE } from '../../../data/perso';
import { Icon } from '../Icon';
import { PhotoFrame } from '../PhotoFrame';

interface FicheMontageProps {
  onExpandPhoto: () => void;
}

/** Le montage vidéo : l'origine du « Cut » de CodaCut, et la formation Editing 360. */
export function FicheMontage({ onExpandPhoto }: FicheMontageProps) {
  return (
    <div className="space-y-4">
      <PhotoFrame src={MONTAGE.image} alt={MONTAGE.imageAlt} isPlaceholder={MONTAGE.isPlaceholder} onExpand={onExpandPhoto} />

      <div className="flex items-center gap-3.5">
        <img src="/brand/codacut-mark.webp" alt="" className="h-12 w-auto shrink-0" />
        <div>
          <p className="font-display text-xl leading-tight font-semibold text-ink">{MONTAGE.subtitle}</p>
          <p className="mt-1 text-[14px] leading-relaxed text-ink/85">{MONTAGE.description}</p>
        </div>
      </div>

      <div className="lg-card flex items-center gap-3 rounded-2xl p-3.5">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-perso text-white shadow-[inset_0_-3px_0_rgb(0_0_0/0.15)]">
          <Icon name="film" className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[16px] leading-tight font-semibold text-ink">{MONTAGE.training.title}</p>
          <p className="text-[12.5px] text-ink/70">{MONTAGE.training.description}</p>
        </div>
        {MONTAGE.training.isPlaceholder && (
          <span className="shrink-0 rounded-full bg-ink/8 px-2.5 py-0.5 text-[11px] font-extrabold text-ink/55">
            Détails à compléter
          </span>
        )}
      </div>
    </div>
  );
}

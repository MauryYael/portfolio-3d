import type { Passion } from '../../../types/content';
import { PhotoFrame } from '../PhotoFrame';
import { TagList } from '../TagList';

interface FichePassionProps {
  passion: Passion;
  onExpandPhoto: () => void;
}

/** Une passion : la photo en grand, quelques mots et des repères. */
export function FichePassion({ passion, onExpandPhoto }: FichePassionProps) {
  return (
    <div className="space-y-4">
      <PhotoFrame
        src={passion.image}
        alt={passion.imageAlt}
        isPlaceholder={passion.isPlaceholder}
        position={passion.imagePosition}
        onExpand={onExpandPhoto}
      />
      <div>
        <p className="font-display text-xl leading-tight font-semibold text-ink">{passion.subtitle}</p>
        <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink/85">{passion.description}</p>
      </div>
      {passion.facts.length > 0 && <TagList tags={passion.facts} />}
    </div>
  );
}

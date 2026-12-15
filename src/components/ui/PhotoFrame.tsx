import { Icon } from './Icon';

interface PhotoFrameProps {
  src: string;
  alt: string;
  /** Vrai tant que l'image est une illustration provisoire. */
  isPlaceholder: boolean;
  /** Cadrage de la photo (CSS object-position). Centrée par défaut. */
  position?: string;
  onExpand: () => void;
}

/** Photo incrustée dans une fiche. Un clic l'ouvre dans la visionneuse. */
export function PhotoFrame({ src, alt, isPlaceholder, position, onExpand }: PhotoFrameProps) {
  return (
    <button type="button" className="photo-frame" onClick={onExpand} aria-label={`Agrandir : ${alt}`}>
      <img src={src} alt={alt} style={{ objectPosition: position }} draggable={false} />
      {isPlaceholder && (
        <span className="absolute top-3 left-3 rounded-full bg-ink/75 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
          Image provisoire
        </span>
      )}
      <span className="frame-zoom">
        <Icon name="expand" className="size-3.5" />
        Agrandir
      </span>
    </button>
  );
}

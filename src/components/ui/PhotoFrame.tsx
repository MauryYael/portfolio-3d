interface PhotoFrameProps {
  src: string;
  alt: string;
  /** Vrai tant que l'image est une illustration provisoire. */
  isPlaceholder: boolean;
  /** Cadrage de la photo (CSS object-position). Centrée par défaut. */
  position?: string;
}

/** Photo incrustée dans une fiche. */
export function PhotoFrame({ src, alt, isPlaceholder, position }: PhotoFrameProps) {
  return (
    <div className="photo-frame">
      <img src={src} alt={alt} style={{ objectPosition: position }} draggable={false} />
      {isPlaceholder && (
        <span className="absolute top-3 left-3 rounded-full bg-ink/75 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
          Image provisoire
        </span>
      )}
    </div>
  );
}

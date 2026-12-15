import { Icon } from './Icon';

interface BrowserFrameProps {
  /** Capture pleine page du site. */
  src: string;
  alt: string;
  /** Texte de la barre d'adresse. */
  address: string;
  onExpand: () => void;
}

/**
 * Aperçu d'un site dans un cadre de navigateur.
 * Au survol, la capture défile jusqu'en bas ; au clic, elle s'ouvre dans la visionneuse.
 */
export function BrowserFrame({ src, alt, address, onExpand }: BrowserFrameProps) {
  return (
    <figure className="browser-frame">
      <div className="flex items-center gap-1.5 border-b border-ink/10 bg-base-200/70 px-3 py-2" aria-hidden="true">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-2 flex-1 truncate rounded-full bg-white px-3 py-0.5 text-[11px] font-bold text-ink/60">
          {address}
        </span>
      </div>
      <button type="button" className="browser-view" onClick={onExpand} aria-label={`Agrandir : ${alt}`}>
        <img src={src} alt={alt} className="browser-shot" loading="lazy" draggable={false} />
        <span className="frame-zoom">
          <Icon name="expand" className="size-3.5" />
          Agrandir
        </span>
      </button>
    </figure>
  );
}

interface BrandProps {
  /** Pendant la visite d'un pôle, le logo s'efface. */
  isHidden: boolean;
}

/** Le logo CodaCut et le titre du site, en haut à gauche. */
export function Brand({ isHidden }: BrandProps) {
  return (
    <header
      className={`clay pointer-events-auto absolute top-3 left-3 flex items-center gap-3 rounded-2xl py-2 pr-4 pl-3 transition duration-500 md:top-5 md:left-5 ${
        isHidden ? 'pointer-events-none -translate-y-3 opacity-0' : ''
      }`}
    >
      <img src="/brand/codacut-mark.webp" alt="" width={240} height={195} className="h-9 w-auto" />
      <span className="flex flex-col leading-tight">
        <span className="font-display text-lg font-semibold text-[#16264a]">
          Coda<span className="text-codacut">Cut</span>
        </span>
        <span className="text-xs text-ink/60">Le portfolio de Yael Maury</span>
      </span>
    </header>
  );
}

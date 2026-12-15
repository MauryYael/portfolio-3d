import { Icon } from './Icon';

interface FirstVisitHintProps {
  onDismiss: () => void;
}

/** Astuce affichée à la première visite : elle disparaît au premier geste. */
export function FirstVisitHint({ onDismiss }: FirstVisitHintProps) {
  return (
    <div
      role="status"
      className="clay hint-enter pointer-events-auto absolute bottom-22 left-1/2 flex w-[min(24rem,calc(100%-1.5rem))] -translate-x-1/2 items-center gap-3 rounded-3xl p-3 pr-3.5 md:bottom-26"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-sea/15 text-sea">
        <Icon name="pointer" className="hint-swipe size-6" />
      </span>
      <p className="flex-1 text-sm leading-snug text-ink">
        <strong className="font-display block text-base font-semibold">Fais glisser pour tourner l’île</strong>
        <span className="text-ink/70">Puis clique sur un bâtiment pour l’explorer.</span>
      </p>
      <button type="button" onClick={onDismiss} className="btn btn-sm btn-neutral rounded-xl">
        Compris
      </button>
    </div>
  );
}

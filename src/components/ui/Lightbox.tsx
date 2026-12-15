import type { LightboxState } from '../../types/lightbox'
import { Icon } from './Icon'

interface LightboxProps {
  /** null : visionneuse fermée. */
  state: LightboxState | null
  onClose: () => void
  onStep: (step: number) => void
}

/** Visionneuse : une photo en grand par-dessus l'île, avec la précédente et la suivante. */
export function Lightbox({ state, onClose, onStep }: LightboxProps) {
  if (state === null) return null

  const image = state.images[state.index]
  const hasSeveral = state.images.length > 1

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={image.caption}
      className="lightbox pointer-events-auto absolute inset-0 z-40 flex flex-col items-center justify-center gap-3 p-3 md:p-6"
      onClick={onClose}
    >
      <div
        key={image.src}
        className="lightbox-stage min-h-0 max-w-full overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <img src={image.src} alt={image.alt} className="block max-h-[78dvh] w-auto max-w-full object-contain" />
      </div>

      <div
        className="clay flex shrink-0 items-center gap-2 rounded-full py-1.5 pr-1.5 pl-4"
        onClick={(event) => event.stopPropagation()}
      >
        <p className="text-sm font-bold text-ink">{image.caption}</p>
        {hasSeveral && (
          <>
            <span className="text-xs font-bold text-ink/50">
              {state.index + 1}/{state.images.length}
            </span>
            <button type="button" onClick={() => onStep(-1)} className="btn btn-circle btn-sm btn-ghost" aria-label="Image précédente">
              <Icon name="chevron-left" className="size-4" />
            </button>
            <button type="button" onClick={() => onStep(1)} className="btn btn-circle btn-sm btn-ghost" aria-label="Image suivante">
              <Icon name="chevron-right" className="size-4" />
            </button>
          </>
        )}
        <button type="button" onClick={onClose} className="btn btn-circle btn-sm btn-neutral" aria-label="Fermer la visionneuse">
          <Icon name="x" className="size-4" />
        </button>
      </div>
    </div>
  )
}

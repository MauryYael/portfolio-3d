import { useEffect, useReducer, useState } from 'react'
import { Scene } from './components/3d/Scene'
import { Overlay } from './components/ui/Overlay'
import { ZONE_INFO } from './data/zones'
import { useLocalStorage } from './hooks/useLocalStorage'
import { explorationReducer, initialExploration } from './state/explorationReducer'
import type { GalleryImage, LightboxState } from './types/bubble'
import type { Zone } from './types/zone'

const VISITED_KEY = 'portfolio-visited-zones'
const HINT_KEY = 'portfolio-hint-seen'

export default function App() {
  // La navigation : le pôle ouvert et sa fiche (reducer)
  const [state, dispatch] = useReducer(explorationReducer, initialExploration)
  const { activeZone, detail } = state
  // Sauvegardés dans le navigateur : un appel au hook par clé
  const [visitedZones, setVisitedZones] = useLocalStorage<Zone[]>(VISITED_KEY, [])
  const [hasSeenHint, setHasSeenHint] = useLocalStorage(HINT_KEY, false)
  // La visionneuse : les images affichées et celle qu'on regarde, ou null si elle est fermée
  const [lightbox, setLightbox] = useState<LightboxState | null>(null)

  // Valeurs dérivées
  const isDetailOpen = detail !== null && detail.isOpen
  const hasItemOpen = isDetailOpen && detail.itemId !== null
  const isLightboxOpen = lightbox !== null

  function handleSelectZone(zone: Zone) {
    dispatch({ type: 'ZONE_SELECTED', zone })
    setLightbox(null)
    setVisitedZones((current) => (current.includes(zone) ? current : [...current, zone]))
  }

  function handleClose() {
    dispatch({ type: 'ZONE_CLOSED' })
    setLightbox(null)
  }

  // itemId : un élément précis de la fiche (un projet), ou null pour sa vue d'ensemble
  function handleOpenBubble(bubbleId: string, itemId: string | null = null) {
    dispatch({ type: 'BUBBLE_OPENED', bubbleId, itemId })
  }

  function handleCloseBubble() {
    dispatch({ type: 'BUBBLE_CLOSED' })
  }

  function handleOpenLightbox(images: GalleryImage[], index: number) {
    setLightbox({ images, index })
  }

  function handleCloseLightbox() {
    setLightbox(null)
  }

  // step vaut -1 (précédente) ou 1 (suivante) ; le modulo fait boucler de la dernière à la première
  function handleStepLightbox(step: number) {
    setLightbox((current) =>
      current
        ? { ...current, index: (current.index + step + current.images.length) % current.images.length }
        : current,
    )
  }

  function handleDismissHint() {
    setHasSeenHint(true)
  }

  // Le clavier : Échap ferme ce qui est au premier plan, les flèches changent d'image
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (isLightboxOpen) setLightbox(null)
        else if (hasItemOpen && detail) dispatch({ type: 'BUBBLE_OPENED', bubbleId: detail.bubbleId, itemId: null })
        else if (isDetailOpen) dispatch({ type: 'BUBBLE_CLOSED' })
        else dispatch({ type: 'ZONE_CLOSED' })
      } else if (isLightboxOpen && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        handleStepLightbox(event.key === 'ArrowLeft' ? -1 : 1)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isLightboxOpen, isDetailOpen, hasItemOpen, detail])

  useEffect(() => {
    document.title = activeZone ? `${ZONE_INFO[activeZone].title} · Portfolio CodaCut` : 'Portfolio CodaCut'
  }, [activeZone])

  return (
    <main className="relative h-dvh w-screen overflow-clip bg-sea">
      <h1 className="sr-only">Portfolio CodaCut : une île à explorer</h1>
      <Scene
        activeZone={activeZone}
        isDetailOpen={isDetailOpen}
        onSelectZone={handleSelectZone}
        onRotateStart={handleDismissHint}
      />
      <Overlay
        activeZone={activeZone}
        detail={detail}
        lightbox={lightbox}
        visitedZones={visitedZones}
        showHint={!hasSeenHint}
        onSelectZone={handleSelectZone}
        onClose={handleClose}
        onOpenBubble={handleOpenBubble}
        onCloseBubble={handleCloseBubble}
        onOpenLightbox={handleOpenLightbox}
        onCloseLightbox={handleCloseLightbox}
        onStepLightbox={handleStepLightbox}
        onDismissHint={handleDismissHint}
      />
    </main>
  )
}

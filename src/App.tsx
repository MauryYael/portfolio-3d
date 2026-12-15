import { useEffect, useReducer, useState } from 'react'
import { Brand } from './components/ui/Brand'
import { Lightbox } from './components/ui/Lightbox'
import { LiquidGlassFilter } from './components/ui/LiquidGlassFilter'
import { ZoneHeader } from './components/ui/ZoneHeader'
import { ZoneNav } from './components/ui/ZoneNav'
import { ZonePanel } from './components/ui/ZonePanel'
import { ZONE_INFO } from './data/zones'
import type { Zone } from './types/zone'
import type { GalleryImage, LightboxState } from './types/lightbox'
import { useLocalStorage } from './hooks/useLocalStorage'
import { Scene } from './components/3d/Scene'
import { explorationReducer, initialExploration } from './state/explorationReducer'

const VISITED_KEY = 'portfolio-visited-zones'

export default function App() {
  const [state, dispatch] = useReducer(explorationReducer, initialExploration)
  const { activeZone, detail } = state
  const openBubbleId = detail?.isOpen ? detail.bubbleId : null
  const [visitedZones, setVisitedZones] = useLocalStorage<Zone[]>(VISITED_KEY, [])
  // La visionneuse : null quand elle est fermée
  const [lightbox, setLightbox] = useState<LightboxState | null>(null)
  const isLightboxOpen = lightbox !== null

  function handleSelectZone(zone: Zone) {
    dispatch({ type: 'ZONE_SELECTED', zone })
    setVisitedZones((current) => (current.includes(zone) ? current : [...current, zone]))
  }

  function handleClose() {
    dispatch({ type: 'ZONE_CLOSED' })
  }

  // Ouvre la visionneuse sur une liste d'images, à la place index
  function handleOpenLightbox(images: GalleryImage[], index: number) {
    setLightbox({ images, index })
  }

  function handleCloseLightbox() {
    setLightbox(null)
  }

  // step vaut -1 (précédente) ou 1 (suivante) ; le modulo fait boucler les images
  function handleStepLightbox(step: number) {
    setLightbox((current) =>
      current
        ? { ...current, index: (current.index + step + current.images.length) % current.images.length }
        : current,
    )
  }

  useEffect(() => {
    if (activeZone === null) return
    function handleKeyDown(event: KeyboardEvent) {
      // Visionneuse ouverte : elle prend les touches en priorité
      if (isLightboxOpen) {
        if (event.key === 'Escape') handleCloseLightbox()
        if (event.key === 'ArrowLeft') handleStepLightbox(-1)
        if (event.key === 'ArrowRight') handleStepLightbox(1)
        return
      }
      if (event.key !== 'Escape') return
      if (openBubbleId !== null) {
        dispatch({ type: 'BUBBLE_CLOSED' })
      } else {
        dispatch({ type: 'ZONE_CLOSED' })
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeZone, openBubbleId, isLightboxOpen])

  useEffect(() => {
    document.title = activeZone ? `${ZONE_INFO[activeZone].title} · Portfolio CodaCut` : 'Portfolio CodaCut'
  }, [activeZone])

  return (
    <main className="relative h-dvh w-screen overflow-clip bg-sea" data-open="true">
      <h1 className="sr-only">Portfolio CodaCut : une île à explorer</h1>
      <LiquidGlassFilter />
      <Scene
        activeZone={activeZone}
        isDetailOpen={openBubbleId !== null}
        onSelectZone={handleSelectZone}
      />

      {activeZone === null && <Brand />}

      {activeZone && (
        <>
          <ZoneHeader zone={activeZone} onSelectZone={handleSelectZone} onClose={handleClose} />
          <ZonePanel
            zone={activeZone}
            openBubbleId={openBubbleId}
            onOpenBubble={(bubbleId) => dispatch({ type: 'BUBBLE_OPENED', bubbleId, itemId: null })}
            onCloseBubble={() => dispatch({ type: 'BUBBLE_CLOSED' })}
            onOpenLightbox={handleOpenLightbox}
          />
        </>
      )}

      {activeZone === null && (
        <ZoneNav activeZone={activeZone} visitedZones={visitedZones} onSelectZone={handleSelectZone} />
      )}

      {/* Rendue tout le temps : Lightbox renvoie null quand state vaut null */}
      <Lightbox state={lightbox} onClose={handleCloseLightbox} onStep={handleStepLightbox} />
    </main>
  )
}

import { useEffect, useReducer } from 'react'
import { Brand } from './components/ui/Brand'
import { LiquidGlassFilter } from './components/ui/LiquidGlassFilter'
import { ZoneNav } from './components/ui/ZoneNav'
import { ZonePanel } from './components/ui/ZonePanel'
import { ZONE_INFO } from './data/zones'
import type { Zone } from './types/zone'
import { useLocalStorage } from './hooks/useLocalStorage'
import { Scene } from './components/3d/Scene'
import { explorationReducer, initialExploration } from './state/explorationReducer'

// nom de la clé pourlocalStorage
const VISITED_KEY = 'portfolio-visited-zones'

export default function App() {
  // useReducer : (pôle ouvert + fiche ouverte)
  const [state, dispatch] = useReducer(explorationReducer, initialExploration)

  // sors les 2 valeurs du state du reducer
  const { activeZone, detail } = state

  // utilisation de mon customhook
  const [visitedZones, setVisitedZones] = useLocalStorage<Zone[]>(VISITED_KEY, [])

  // recalculées à chaque rendu
  const isZoneOpen = activeZone !== null
  const isDetailOpen = detail !== null && detail.isOpen
  const hasItemOpen = isDetailOpen && detail.itemId !== null

  // clic sur un bâtiment ou sur le menu 
  function handleSelectZone(zone: Zone) {
    dispatch({ type: 'ZONE_SELECTED', zone })
    setVisitedZones((current) => (current.includes(zone) ? current : [...current, zone]))
  }

  function handleClose() {
    dispatch({ type: 'ZONE_CLOSED' })
  }

  function handleOpenBubble(bubbleId: string, itemId: string | null = null) {
    dispatch({ type: 'BUBBLE_OPENED', bubbleId, itemId })
  }

  function handleCloseBubble() {
    dispatch({ type: 'BUBBLE_CLOSED' })
  }

  useEffect(() => {
    // effet touche Échap : ferme le projet, puis la bulle, puis le pôle
    if (activeZone === null) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (hasItemOpen && detail) {
        dispatch({ type: 'BUBBLE_OPENED', bubbleId: detail.bubbleId, itemId: null })
      } else if (isDetailOpen) {
        dispatch({ type: 'BUBBLE_CLOSED' })
      } else {
        dispatch({ type: 'ZONE_CLOSED' })
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeZone, detail, isDetailOpen, hasItemOpen])

  // change le titre de l'onglet du navigateur
  useEffect(() => {
    document.title = activeZone ? `${ZONE_INFO[activeZone].title} · Portfolio CodaCut` : 'Portfolio CodaCut'
  }, [activeZone])

  return (
    <main className="relative h-dvh w-screen overflow-clip bg-sea">
      <h1 className="sr-only">Portfolio CodaCut : une île à explorer</h1>
      <LiquidGlassFilter />

      <Scene activeZone={activeZone} isDetailOpen={isDetailOpen} onSelectZone={handleSelectZone} />

      <Brand isHidden={isZoneOpen} />
      <ZoneNav activeZone={activeZone} visitedZones={visitedZones} isHidden={isZoneOpen} onSelectZone={handleSelectZone} />

      <ZonePanel
        activeZone={activeZone}
        detail={detail}
        onSelectZone={handleSelectZone}
        onClose={handleClose}
        onOpenBubble={handleOpenBubble}
        onCloseBubble={handleCloseBubble}
      />
    </main>
  )
}

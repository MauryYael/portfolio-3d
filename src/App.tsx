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

// nom de la clé dans le localStorage pour les pôles visités
const VISITED_KEY = 'portfolio-visited-zones'

// App = le parent commun, c'est lui qui garde le state et le donne à tout le monde
export default function App() {
  // useReducer : le state de la nav (pôle ouvert + fiche ouverte), je change rien direct, j'envoie une action
  const [state, dispatch] = useReducer(explorationReducer, initialExploration)

  // je sors les 2 valeurs du state pour pas écrire state.truc partout
  const { activeZone, detail } = state

  // mon hook : comme un useState mais sauvegardé dans le navigateur
  const [visitedZones, setVisitedZones] = useLocalStorage<Zone[]>(VISITED_KEY, [])

  // valeurs dérivées : recalculées à chaque rendu, jamais stockées donc jamais décalées
  const isZoneOpen = activeZone !== null
  const isDetailOpen = detail !== null && detail.isOpen
  const hasItemOpen = isDetailOpen && detail.itemId !== null

  // clic sur un bâtiment ou sur le menu = la même fonction, donc menu et 3D toujours d'accord
  function handleSelectZone(zone: Zone) {
    dispatch({ type: 'ZONE_SELECTED', zone })
    // forme updater + copie [...current] -> pas de mutation, et pas de doublon
    setVisitedZones((current) => (current.includes(zone) ? current : [...current, zone]))
  }

  function handleClose() {
    dispatch({ type: 'ZONE_CLOSED' })
  }

  // itemId = null par défaut, sert quand on ouvre un projet précis dans la bulle projets
  function handleOpenBubble(bubbleId: string, itemId: string | null = null) {
    dispatch({ type: 'BUBBLE_OPENED', bubbleId, itemId })
  }

  // fermer la fiche : le reducer garde le contenu pour l'anim de sortie
  function handleCloseBubble() {
    dispatch({ type: 'BUBBLE_CLOSED' })
  }

  useEffect(() => {
    // effet touche Échap : ferme le projet, puis la fiche, puis le pôle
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
    // j'écoute le clavier (c'est hors de react donc effet)
    window.addEventListener('keydown', handleKeyDown)
    // cleanup : on enlève l'écouteur sinon ils s'empilent
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeZone, detail, isDetailOpen, hasItemOpen])

  useEffect(() => {
    // le titre de l'onglet suit le pôle ouvert
    document.title = activeZone ? `${ZONE_INFO[activeZone].title} · Portfolio CodaCut` : 'Portfolio CodaCut'
  }, [activeZone])

  return (
    <main className="relative h-dvh w-screen overflow-clip bg-sea">
      <h1 className="sr-only">Portfolio CodaCut : une île à explorer</h1>
      <LiquidGlassFilter />

      {/* la 3D : elle reçoit le pôle ouvert et me renvoie les clics sur les bâtiments */}
      <Scene activeZone={activeZone} isDetailOpen={isDetailOpen} onSelectZone={handleSelectZone} />

      {/* toujours affichés, isHidden les fait juste glisser hors écran en css */}
      <Brand isHidden={isZoneOpen} />
      <ZoneNav activeZone={activeZone} visitedZones={visitedZones} isHidden={isZoneOpen} onSelectZone={handleSelectZone} />

      {/* les 3 pôles : je leur passe le state + les fonctions qui remontent les clics */}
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

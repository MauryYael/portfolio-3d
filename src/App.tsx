// =====================================================================
// App.tsx : le composant racine du portfolio
// ---------------------------------------------------------------------
// À RELIRE AVANT L'ORAL
// App est le « parent commun » : il garde l'état de la navigation
// (quel pôle est ouvert, quelle fiche est ouverte) et le transmet :
//   - à la 3D (Scene), pour déplacer la caméra ;
//   - à l'interface (Brand, ZoneNav, ZonePanel), pour afficher le bon contenu.
// Principe : les données descendent par les props,
//            les événements (clics) remontent par des fonctions on…
// =====================================================================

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

// Clé sous laquelle les pôles visités sont rangés dans le localStorage du navigateur
const VISITED_KEY = 'portfolio-visited-zones'

export default function App() {
  // -------------------------------------------------------------------
  // 1. LE STATE
  // -------------------------------------------------------------------
  // useReducer : la navigation est gérée par une fonction pure (state/explorationReducer.ts).
  // On ne modifie jamais le state directement : on envoie une action avec dispatch,
  // et le reducer calcule le nouvel état. 4 actions : ZONE_SELECTED, ZONE_CLOSED,
  // BUBBLE_OPENED, BUBBLE_CLOSED.
  const [state, dispatch] = useReducer(explorationReducer, initialExploration)

  // Déstructuration : on sort les deux valeurs du state pour les utiliser plus simplement.
  // activeZone : le pôle ouvert, ou null sur la vue de l'île.
  // detail : la fiche ouverte { bubbleId, itemId, isOpen }, ou null.
  const { activeZone, detail } = state

  // Mon custom hook : comme useState, mais la valeur est sauvegardée dans le navigateur.
  // Les pôles visités restent donc cochés dans le menu après un rechargement de la page.
  const [visitedZones, setVisitedZones] = useLocalStorage<Zone[]>(VISITED_KEY, [])

  // -------------------------------------------------------------------
  // 2. LES VALEURS DÉRIVÉES
  // -------------------------------------------------------------------
  // Calculées à chaque rendu à partir du state, jamais stockées :
  // pas de risque qu'elles soient désynchronisées.
  const isZoneOpen = activeZone !== null
  const isDetailOpen = detail !== null && detail.isOpen
  // Vrai quand un projet précis est ouvert dans la fiche « Projets clients »
  const hasItemOpen = isDetailOpen && detail.itemId !== null

  // -------------------------------------------------------------------
  // 3. LES GESTIONNAIRES D'ÉVÉNEMENTS (passés aux enfants par les props)
  // -------------------------------------------------------------------
  // Clic sur un bâtiment de l'île ou sur un bouton du menu
  function handleSelectZone(zone: Zone) {
    dispatch({ type: 'ZONE_SELECTED', zone })
    // Forme updater : on part de la valeur actuelle (current) et on renvoie une copie.
    // On n'ajoute le pôle que s'il n'est pas déjà dans la liste.
    setVisitedZones((current) => (current.includes(zone) ? current : [...current, zone]))
  }

  // Croix de la bulle-titre : retour à la vue de l'île
  function handleClose() {
    dispatch({ type: 'ZONE_CLOSED' })
  }

  // Clic sur une bulle ronde, ou sur un projet de la liste.
  // itemId = null est un paramètre par défaut :
  //   onOpenBubble('moto')                → la fiche « Moto »
  //   onOpenBubble('projets', 'artefact') → le projet Artefact dans la fiche des projets
  function handleOpenBubble(bubbleId: string, itemId: string | null = null) {
    dispatch({ type: 'BUBBLE_OPENED', bubbleId, itemId })
  }

  // Croix de la fiche. Le reducer garde son contenu et passe seulement isOpen à false :
  // le texte reste affiché pendant l'animation de fermeture.
  function handleCloseBubble() {
    dispatch({ type: 'BUBBLE_CLOSED' })
  }

  // -------------------------------------------------------------------
  // 4. LES EFFETS (synchronisation avec l'extérieur de React)
  // -------------------------------------------------------------------
  // Le clavier : Échap ferme ce qui est au premier plan,
  // dans l'ordre : le projet ouvert, puis la fiche, puis le pôle.
  useEffect(() => {
    if (activeZone === null) return // sur l'île, Échap ne fait rien
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (hasItemOpen && detail) {
        // Retour à la liste des projets : on rouvre la même bulle sans projet choisi
        dispatch({ type: 'BUBBLE_OPENED', bubbleId: detail.bubbleId, itemId: null })
      } else if (isDetailOpen) {
        dispatch({ type: 'BUBBLE_CLOSED' })
      } else {
        dispatch({ type: 'ZONE_CLOSED' })
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    // Cleanup : React retire l'ancien écouteur avant d'en poser un nouveau
    // (et quand le composant disparaît). Sans lui, les écouteurs s'empileraient.
    return () => window.removeEventListener('keydown', handleKeyDown)
    // Tableau de dépendances : toutes les valeurs lues dans l'effet.
    // L'effet est relancé quand l'une d'elles change.
  }, [activeZone, detail, isDetailOpen, hasItemOpen])

  // Le titre de l'onglet du navigateur suit le pôle ouvert
  useEffect(() => {
    document.title = activeZone ? `${ZONE_INFO[activeZone].title} · Portfolio CodaCut` : 'Portfolio CodaCut'
  }, [activeZone])

  // -------------------------------------------------------------------
  // 5. LE RENDU (JSX)
  // -------------------------------------------------------------------
  return (
    <main className="relative h-dvh w-screen overflow-clip bg-sea">
      {/* Titre pour les lecteurs d'écran (invisible à l'écran) */}
      <h1 className="sr-only">Portfolio CodaCut : une île à explorer</h1>
      {/* Le filtre SVG qui donne l'effet « verre liquide » aux bulles */}
      <LiquidGlassFilter />

      {/* La 3D : elle reçoit le pôle ouvert (pour la caméra) et remonte les clics sur les bâtiments */}
      <Scene activeZone={activeZone} isDetailOpen={isDetailOpen} onSelectZone={handleSelectZone} />

      {/* Toujours rendus : au lieu de {activeZone === null && <Brand />},
          la prop isHidden les fait glisser hors de l'écran en CSS, avec une animation */}
      <Brand isHidden={isZoneOpen} />
      <ZoneNav activeZone={activeZone} visitedZones={visitedZones} isHidden={isZoneOpen} onSelectZone={handleSelectZone} />

      {/* La vue des pôles (bulle-titre, bulles rondes, fiche). Toujours rendue aussi,
          pour que la fermeture d'un pôle s'anime. Elle reçoit le state (activeZone, detail)
          et les fonctions qui remontent les clics jusqu'ici. */}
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

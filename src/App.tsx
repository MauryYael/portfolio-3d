import { useEffect, useReducer } from 'react'
import { Brand } from './components/ui/Brand'
import { LiquidGlassFilter } from './components/ui/LiquidGlassFilter'
import { ZoneHeader } from './components/ui/ZoneHeader'
import { ZoneNav } from './components/ui/ZoneNav'
import { ZonePanel } from './components/ui/ZonePanel'
import { ZONE_INFO } from './data/zones'
import type { Zone } from './types/zone'
import { useLocalStorage } from './hooks/useLocalStorage'
import { Scene } from './components/3d/Scene'
import { explorationReducer, initialExploration } from './state/explorationReducer'

const VISITED_KEY = 'portfolio-visited-zones'


export default function App() {
  const [state, dispatch] = useReducer(explorationReducer, initialExploration)
  const { activeZone, openBubbleId } = state
  const [visitedZones, setVisitedZones] = useLocalStorage<Zone[]>(VISITED_KEY, [])

  function handleSelectZone(zone: Zone) {
    dispatch({type: 'ZONE_SELECTED', zone})
    setVisitedZones((current)=> (current.includes(zone)? current:[...current,zone]))
  }

  function handleClose() {
    dispatch({type: 'ZONE_CLOSED'})
  }



  useEffect(()=>{
    if(activeZone === null)return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (openBubbleId !== null) {
        dispatch({type: 'BUBBLE_CLOSED'})
      } else{
        dispatch({type: 'ZONE_CLOSED'})
      }
    }
    window.addEventListener('keydown',handleKeyDown)
    return ()=> window.removeEventListener('keydown', handleKeyDown)
  }, [activeZone, openBubbleId])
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
          {/* Calque qui défile au-dessus de l'île quand un pôle est ouvert */}
          <div className="absolute inset-0 overflow-y-auto">
            <ZonePanel
              zone={activeZone}
              openBubbleId={openBubbleId}
              onOpenBubble={(bubbleId) => dispatch({ type: 'BUBBLE_OPENED', bubbleId })}
              onCloseBubble={() => dispatch({ type: 'BUBBLE_CLOSED' })}
            />
          </div>
        </>
      )}

      {activeZone === null && (<ZoneNav activeZone={activeZone} visitedZones={visitedZones} onSelectZone={handleSelectZone} />)}
    </main>
  )
}

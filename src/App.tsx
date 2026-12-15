import { useState, useEffect } from 'react'
import { Brand } from './components/ui/Brand'
import { LiquidGlassFilter } from './components/ui/LiquidGlassFilter'
import { ZoneHeader } from './components/ui/ZoneHeader'
import { ZoneNav } from './components/ui/ZoneNav'
import { ZonePanel } from './components/ui/ZonePanel'
import { ZONE_INFO } from './data/zones'
import type { Zone } from './types/zone'

const VISITED_KEY = 'portfolio-visited-zones'


export default function App() {
  const [activeZone, setActiveZone] = useState<Zone | null>(null)
  const [openBubbleId, setOpenBubbleId] = useState<string | null>(null)
  const [visitedZones, setVisitedZones]= useState<Zone[]>(()=>{
    const saved = localStorage.getItem(VISITED_KEY)
    try{
    return saved ? (JSON.parse(saved) as Zone[]):[]}
    catch{
      return[]
    }
  })

  function handleSelectZone(zone: Zone) {
    setActiveZone(zone)
    setOpenBubbleId(null)
    setVisitedZones((current)=> (current.includes(zone)? current:[...current,zone]))
  }

  function handleClose() {
    setActiveZone(null)
    setOpenBubbleId(null)
  }
  useEffect(()=>{
    localStorage.setItem(VISITED_KEY,JSON.stringify(visitedZones))
  },[visitedZones])


  useEffect(()=>{
    if(activeZone === null)return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (openBubbleId !== null) {
        setOpenBubbleId(null)
      } else{
        setActiveZone(null)
      }
    }
    window.addEventListener('keydown',handleKeyDown)
    return ()=> window.removeEventListener('keydown', handleKeyDown)
  }, [activeZone, openBubbleId])
   useEffect(() => {
    document.title = activeZone ? `${ZONE_INFO[activeZone].title} · Portfolio CodaCut` : 'Portfolio CodaCut'
  }, [activeZone])
  return (
    <main className="grid h-dvh w-screen place-items-center overflow-y-auto" data-open="true">
      <LiquidGlassFilter />
      {activeZone === null && <Brand />}

      {activeZone && (
        <>
          <ZoneHeader zone={activeZone} onSelectZone={handleSelectZone} onClose={handleClose} />
          <ZonePanel
            zone={activeZone}
            openBubbleId={openBubbleId}
            onOpenBubble={setOpenBubbleId}
            onCloseBubble={() => setOpenBubbleId(null)}
          />
        </>
      )}

      {activeZone === null && (<ZoneNav activeZone={activeZone} visitedZones={visitedZones} onSelectZone={handleSelectZone} />)}
    </main>
  )
}

import { useState } from 'react'
import { Brand } from './components/ui/Brand'
import { LiquidGlassFilter } from './components/ui/LiquidGlassFilter'
import { ZoneNav } from './components/ui/ZoneNav'
import { ZonePanel } from './components/ui/ZonePanel'
import type { Zone } from './types/zone'

export default function App() {
  const [activeZone, setActiveZone] = useState<Zone | null>(null)
  const [openBubbleId, setOpenBubbleId] = useState<string | null>(null)

  function handleSelectZone(zone: Zone) {
    setActiveZone(zone)
    setOpenBubbleId(null)
  }

  return (
    <main className="grid h-dvh w-screen place-items-center overflow-y-auto" data-open="true">
      <LiquidGlassFilter />
      <Brand />

      {activeZone && (
        <ZonePanel
          zone={activeZone}
          openBubbleId={openBubbleId}
          onOpenBubble={setOpenBubbleId}
          onCloseBubble={() => setOpenBubbleId(null)}
        />
      )}

      <ZoneNav activeZone={activeZone} onSelectZone={handleSelectZone} />
    </main>
  )
}
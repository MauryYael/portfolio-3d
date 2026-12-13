import {useState} from 'react'
import { Brand } from './components/ui/Brand'
import { LiquidGlassFilter } from './components/ui/LiquidGlassFilter'
import { ZonePanel } from './components/ui/ZonePanel'
import {ZoneNav} from './components/ui/ZoneNav'
import type {Zone} from './types/zone'


export default function App() {
  const[activeZone, setActiveZone] = useState<Zone|null>(null)
  return (
    <main className="grid h-dvh w-screen place-items-center overflow-y-auto" data-open="true">
      <LiquidGlassFilter />
      <Brand />
      {activeZone && <ZonePanel zone={activeZone} />}
      <ZoneNav activeZone={activeZone} onSelectZone={setActiveZone} />
    </main>
  )
}
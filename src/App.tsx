import { Brand } from './components/ui/Brand'
import { LiquidGlassFilter } from './components/ui/LiquidGlassFilter'
import { ZonePanel } from './components/ui/ZonePanel'

export default function App() {
  return (
    <main className="grid h-dvh w-screen place-items-center overflow-y-auto" data-open="true">
      <LiquidGlassFilter />
      <Brand />
      <ZonePanel zone="codacut" />
    </main>
  )
}
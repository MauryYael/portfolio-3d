import { Brand } from './components/ui/Brand'
import { Bubble } from './components/ui/Bubble'
import { LiquidGlassFilter } from './components/ui/LiquidGlassFilter'
import { TagList } from './components/ui/TagList'

export default function App() {
  return (
    <main className="grid h-dvh w-screen place-items-center" data-open="true">
      <LiquidGlassFilter />
      <Brand />
      <div className="w-80">
        <Bubble title="Technologies">
          <TagList tags={['React', 'TypeScript', 'Tailwind', 'PHP']} />
        </Bubble>
      </div>
    </main>
  )
}
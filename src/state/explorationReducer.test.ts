import { describe, expect, it } from 'vitest'
import { explorationReducer, initialExploration } from './explorationReducer'
import type { ExplorationState } from './explorationReducer'

describe('explorationReducer', () => {
  it('ouvre un pôle et referme la bulle ouverte', () => {
    const before: ExplorationState = { activeZone: 'codacut', openBubbleId: 'projets' }

    const after = explorationReducer(before, { type: 'ZONE_SELECTED', zone: 'perso' })

    expect(after).toEqual({ activeZone: 'perso', openBubbleId: null })
    expect(before).toEqual({ activeZone: 'codacut', openBubbleId: 'projets' })
  })

  it('ouvre une bulle sans changer de pôle', () => {
    const before: ExplorationState = { activeZone: 'etudes', openBubbleId: null }

    const after = explorationReducer(before, { type: 'BUBBLE_OPENED', bubbleId: 'cv' })

    expect(after).toEqual({ activeZone: 'etudes', openBubbleId: 'cv' })
    expect(after).not.toBe(before)
  })

  it("revient à l'île en fermant tout", () => {
    const before: ExplorationState = { activeZone: 'perso', openBubbleId: 'github' }

    const after = explorationReducer(before, { type: 'ZONE_CLOSED' })

    expect(after).toEqual(initialExploration)
  })
})
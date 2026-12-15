import type { Zone } from '../types/zone'

export interface ExplorationState {
  activeZone: Zone | null
  openBubbleId: string | null
}

export type ExplorationAction =
  | { type: 'ZONE_SELECTED'; zone: Zone }
  | { type: 'ZONE_CLOSED' }
  | { type: 'BUBBLE_OPENED'; bubbleId: string }
  | { type: 'BUBBLE_CLOSED' }

export const initialExploration: ExplorationState = {
  activeZone: null,
  openBubbleId: null,
}

export function explorationReducer(state: ExplorationState, action: ExplorationAction): ExplorationState {
  switch (action.type) {
    case 'ZONE_SELECTED':
      return { activeZone: action.zone, openBubbleId: null }
    case 'ZONE_CLOSED':
      return { activeZone: null, openBubbleId: null }
    case 'BUBBLE_OPENED':
      return { ...state, openBubbleId: action.bubbleId }
    case 'BUBBLE_CLOSED':
      return { ...state, openBubbleId: null }
  }
}
import type { Zone } from '../types/zone'

export interface DetailState {
  bubbleId: string       
  itemId: string | null  
  isOpen: boolean      
}

export interface ExplorationState {
  activeZone: Zone | null
  detail: DetailState | null
}

export type ExplorationAction =
  | { type: 'ZONE_SELECTED'; zone: Zone }
  | { type: 'ZONE_CLOSED' }
  | { type: 'BUBBLE_OPENED'; bubbleId: string; itemId: string | null }
  | { type: 'BUBBLE_CLOSED' }

export const initialExploration: ExplorationState = {
  activeZone: null,
  detail: null,
}

export function explorationReducer(state: ExplorationState, action: ExplorationAction): ExplorationState {
  switch (action.type) {
    case 'ZONE_SELECTED':
      return { activeZone: action.zone, detail: null }
    case 'ZONE_CLOSED':
      return { activeZone: null, detail: null }
    case 'BUBBLE_OPENED':
      return { ...state, detail: { bubbleId: action.bubbleId, itemId: action.itemId, isOpen: true } }
    case 'BUBBLE_CLOSED':
      return { ...state, detail: state.detail ? { ...state.detail, isOpen: false } : null }
  }
}
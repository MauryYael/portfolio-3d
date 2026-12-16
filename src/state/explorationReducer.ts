import type { Zone } from '../types/zone'

export interface DetailState {
  bubbleId: string
  itemId: string | null
  isOpen: boolean
}

// Les 2 éléments principaux
export interface ExplorationState {
  activeZone: Zone | null
  detail: DetailState | null
}

// définition de action et ses 4 actions possibles
export type ExplorationAction =
  | { type: 'ZONE_SELECTED'; zone: Zone }
  | { type: 'ZONE_CLOSED' }
  | { type: 'BUBBLE_OPENED'; bubbleId: string; itemId: string | null }
  | { type: 'BUBBLE_CLOSED' }


export const initialExploration: ExplorationState = {
  activeZone: null,
  detail: null,
}

// la fonction, ancien state + action -> nouveau state
export function explorationReducer(state: ExplorationState, action: ExplorationAction): ExplorationState {
  switch (action.type) {
    // changer de pôle ferme aussi la bulle si ouverte
    case 'ZONE_SELECTED':
      return { activeZone: action.zone, detail: null }
   // fermer le pole ferme aussi la bulle
    case 'ZONE_CLOSED':
      return { activeZone: null, detail: null }
    // cree un nouvel objet :garde le pôle et change juste la fiche
    case 'BUBBLE_OPENED':
      return { ...state, detail: { bubbleId: action.bubbleId, itemId: action.itemId, isOpen: true } }
    // cree un nouvel objet vérifie si il y a une fiche ouverte si oui isOpen passe à false
    case 'BUBBLE_CLOSED':
      return { ...state, detail: state.detail ? { ...state.detail, isOpen: false } : null }
  }
}

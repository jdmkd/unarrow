import {
  applyMove,
  getValidArrowIds,
  levelToGameState,
  type EngineEvent,
  type GameState,
  type LevelDefinition,
} from '@/game/core';

export interface GameSessionState {
  readonly level: LevelDefinition;
  readonly gameState: GameState;
  readonly isLocked: boolean;
  readonly rejectedArrowId: string | null;
  readonly hintArrowId: string | null;
  readonly lastEvents: readonly EngineEvent[];
}

export type SessionAction =
  | { readonly type: 'TAP_ARROW'; readonly arrowId: string; readonly lockOnSuccess?: boolean }
  | { readonly type: 'UNLOCK' }
  | { readonly type: 'CLEAR_REJECTED' }
  | { readonly type: 'REQUEST_HINT' }
  | { readonly type: 'RESTART' }
  | { readonly type: 'LOAD_LEVEL'; readonly level: LevelDefinition };

export function createSessionState(level: LevelDefinition): GameSessionState {
  return {
    level,
    gameState: levelToGameState(level),
    isLocked: false,
    rejectedArrowId: null,
    hintArrowId: null,
    lastEvents: [],
  };
}

/**
 * Pure reducer governing interaction locking, rapid-tap protection,
 * invalid-tap feedback, hints, and level restarts.
 */
export function sessionReducer(state: GameSessionState, action: SessionAction): GameSessionState {
  switch (action.type) {
    case 'LOAD_LEVEL':
      return createSessionState(action.level);

    case 'RESTART':
      return createSessionState(state.level);

    case 'UNLOCK':
      return state.isLocked ? { ...state, isLocked: false } : state;

    case 'CLEAR_REJECTED':
      return state.rejectedArrowId !== null ? { ...state, rejectedArrowId: null } : state;

    case 'REQUEST_HINT': {
      if (state.isLocked || state.gameState.status !== 'playing') {
        return state;
      }
      const validIds = getValidArrowIds(state.gameState);
      const nextHintId = validIds[0] ?? null;
      if (!nextHintId) {
        return state;
      }
      const result = applyMove(state.gameState, { type: 'USE_HINT' });
      return {
        ...state,
        gameState: result.state,
        hintArrowId: nextHintId,
        rejectedArrowId: null,
        lastEvents: result.events,
      };
    }

    case 'TAP_ARROW': {
      if (state.isLocked || state.gameState.status !== 'playing') {
        return state;
      }

      const result = applyMove(state.gameState, {
        type: 'TAP_ARROW',
        arrowId: action.arrowId,
      });

      const cleared = result.events.some((e) => e.type === 'ARROW_CLEARED');
      if (cleared) {
        return {
          ...state,
          gameState: result.state,
          isLocked: action.lockOnSuccess ?? true,
          rejectedArrowId: null,
          hintArrowId: null,
          lastEvents: result.events,
        };
      }

      const rejected = result.events.find((e) => e.type === 'MOVE_REJECTED');
      if (rejected && rejected.type === 'MOVE_REJECTED' && rejected.reason === 'blocked') {
        return {
          ...state,
          gameState: result.state,
          rejectedArrowId: action.arrowId,
          lastEvents: result.events,
        };
      }

      return {
        ...state,
        gameState: result.state,
        lastEvents: result.events,
      };
    }
  }
}

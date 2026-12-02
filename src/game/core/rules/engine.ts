import { hasAnyValidMove, validateMove } from '../movement/validateMove';
import type {
  ArrowEntity,
  Board,
  EngineEvent,
  GameState,
  GameStatus,
  PlayerAction,
} from '../types';
import { calculateScore } from './scoring';

export interface CreateGameStateParams {
  readonly levelId: string;
  readonly board: Board;
  readonly arrows: readonly ArrowEntity[];
  readonly parMoves?: number;
}

export interface ApplyMoveResult {
  readonly state: GameState;
  readonly events: readonly EngineEvent[];
}

/**
 * Returns true if every arrow on the board has been cleared.
 */
export function isSolved(state: Pick<GameState, 'arrows'>): boolean {
  return state.arrows.every((arrow) => arrow.state === 'cleared');
}

function resolveStatus(baseState: GameState): GameStatus {
  if (isSolved(baseState)) {
    return 'won';
  }
  if (!hasAnyValidMove({ ...baseState, status: 'playing' })) {
    return 'stuck';
  }
  return 'playing';
}

/**
 * Creates an immutable initial `GameState` and evaluates its starting status.
 */
export function createGameState(params: CreateGameStateParams): GameState {
  const arrows: ArrowEntity[] = params.arrows.map((arrow) => ({ ...arrow }));
  const board: Board = {
    width: params.board.width,
    height: params.board.height,
    blockers: params.board.blockers.map((blocker) => ({ ...blocker })),
  };

  const draft: GameState = {
    levelId: params.levelId,
    board,
    arrows,
    moveCount: 0,
    invalidTapCount: 0,
    hintsUsed: 0,
    parMoves: params.parMoves ?? arrows.length,
    status: 'playing',
    history: [],
  };

  return {
    ...draft,
    status: resolveStatus(draft),
  };
}

/**
 * Pure deterministic state transition function for player actions.
 * Never mutates the input `state`.
 */
export function applyMove(state: GameState, action: PlayerAction): ApplyMoveResult {
  if (action.type === 'USE_HINT') {
    if (state.status !== 'playing') {
      return { state, events: [] };
    }
    const hintsUsed = state.hintsUsed + 1;
    return {
      state: {
        ...state,
        hintsUsed,
      },
      events: [{ type: 'HINT_RECORDED', hintsUsed }],
    };
  }

  const validation = validateMove(state, action.arrowId);
  if (!validation.valid) {
    const nextInvalidTapCount =
      validation.reason === 'blocked' ? state.invalidTapCount + 1 : state.invalidTapCount;

    const nextState: GameState =
      nextInvalidTapCount === state.invalidTapCount
        ? state
        : {
            ...state,
            invalidTapCount: nextInvalidTapCount,
          };

    return {
      state: nextState,
      events: [
        {
          type: 'MOVE_REJECTED',
          arrowId: action.arrowId,
          reason: validation.reason,
          blockedById: validation.blockedById,
          blockedAt: validation.blockedAt,
        },
      ],
    };
  }

  const nextArrows = state.arrows.map((arrow) =>
    arrow.id === action.arrowId ? { ...arrow, state: 'cleared' as const } : arrow,
  );
  const nextMoveCount = state.moveCount + 1;
  const nextHistory = [...state.history, { arrowId: action.arrowId, moveNumber: nextMoveCount }];

  const candidateState: GameState = {
    ...state,
    arrows: nextArrows,
    moveCount: nextMoveCount,
    history: nextHistory,
  };

  const nextStatus = resolveStatus(candidateState);
  const finalState: GameState = {
    ...candidateState,
    status: nextStatus,
  };

  const events: EngineEvent[] = [
    {
      type: 'ARROW_CLEARED',
      arrowId: action.arrowId,
      traversedCells: validation.traversedCells,
      exitCoord: validation.exitCoord,
    },
  ];

  if (nextStatus === 'won') {
    const scoreResult = calculateScore(finalState);
    events.push({
      type: 'LEVEL_SOLVED',
      arrowId: action.arrowId,
      moveCount: nextMoveCount,
      stars: scoreResult.stars,
      score: scoreResult.score,
    });
  } else if (nextStatus === 'stuck') {
    const remainingArrows = nextArrows.filter((arrow) => arrow.state === 'active').length;
    events.push({
      type: 'BOARD_STUCK',
      arrowId: action.arrowId,
      remainingArrows,
    });
  }

  return {
    state: finalState,
    events,
  };
}

/**
 * Replays a sequence of player actions from `initialState` deterministically.
 */
export function replayActions(
  initialState: GameState,
  actions: readonly PlayerAction[],
): GameState {
  let current = initialState;
  for (const action of actions) {
    current = applyMove(current, action).state;
  }
  return current;
}

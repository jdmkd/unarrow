export type Direction = 'up' | 'down' | 'left' | 'right';

export interface Coord {
  readonly row: number;
  readonly col: number;
}

export type ArrowState = 'active' | 'cleared';

export interface ArrowEntity {
  readonly id: string;
  readonly row: number;
  readonly col: number;
  readonly direction: Direction;
  readonly length: number;
  readonly state: ArrowState;
}

export type BlockerKind = 'wall';

export interface BlockerEntity {
  readonly id: string;
  readonly row: number;
  readonly col: number;
  readonly kind: BlockerKind;
}

export interface Board {
  readonly width: number;
  readonly height: number;
  readonly blockers: readonly BlockerEntity[];
}

export type GameStatus = 'playing' | 'won' | 'stuck';

export interface MoveRecord {
  readonly arrowId: string;
  readonly moveNumber: number;
}

export interface GameState {
  readonly levelId: string;
  readonly board: Board;
  readonly arrows: readonly ArrowEntity[];
  readonly moveCount: number;
  readonly invalidTapCount: number;
  readonly hintsUsed: number;
  readonly parMoves: number;
  readonly status: GameStatus;
  readonly history: readonly MoveRecord[];
}

export type PlayerAction =
  { readonly type: 'TAP_ARROW'; readonly arrowId: string } | { readonly type: 'USE_HINT' };

export type MoveRejectionReason = 'not_found' | 'already_cleared' | 'game_not_playing' | 'blocked';

export type MoveValidationResult =
  | {
      readonly valid: true;
      readonly arrowId: string;
      readonly traversedCells: readonly Coord[];
      readonly exitCoord: Coord;
    }
  | {
      readonly valid: false;
      readonly arrowId: string;
      readonly reason: MoveRejectionReason;
      readonly blockedById?: string;
      readonly blockedAt?: Coord;
    };

export type EngineEvent =
  | {
      readonly type: 'ARROW_CLEARED';
      readonly arrowId: string;
      readonly traversedCells: readonly Coord[];
      readonly exitCoord: Coord;
    }
  | {
      readonly type: 'LEVEL_SOLVED';
      readonly arrowId: string;
      readonly moveCount: number;
      readonly stars: number;
      readonly score: number;
    }
  | {
      readonly type: 'BOARD_STUCK';
      readonly arrowId: string;
      readonly remainingArrows: number;
    }
  | {
      readonly type: 'MOVE_REJECTED';
      readonly arrowId: string;
      readonly reason: MoveRejectionReason;
      readonly blockedById?: string;
      readonly blockedAt?: Coord;
    }
  | {
      readonly type: 'HINT_RECORDED';
      readonly hintsUsed: number;
    };

export interface ScoreResult {
  readonly score: number;
  readonly stars: 1 | 2 | 3;
}

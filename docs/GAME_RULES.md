# Game Rules — UNARROW: THE LAST MOVE

## Board & Coordinates

- The puzzle board is a 2D grid of `width` columns and `height` rows (`0 <= row < height`, `0 <= col < width`).
- `(0, 0)` is the top-left cell.
- Game logic operates exclusively on logical board coordinates; screen coordinates are derived by the renderer.

## Entities

- **Arrow (`ArrowEntity`)**:
  - Has a cardinal `direction` (`up`, `down`, `left`, `right`), a head position `(row, col)`, a `length >= 1`, and a `state` (`active` or `cleared`).
  - For `length > 1`, the head is at `(row, col)` and the body extends `length - 1` cells opposite to `direction`.
- **Blocker (`BlockerEntity`)**:
  - Static obstacle (`wall`) occupying a board cell that cannot be cleared and blocks arrow paths.

## Movement & Collision

- When the player taps an `active` arrow:
  1. The engine raycasts forward from the arrow's head `(row, col)` along `direction`.
  2. If the ray reaches the board boundary without encountering an `active` arrow or `blocker`, the move is **valid**:
     - The arrow transitions to `cleared`.
     - `moveCount` increments by `1`.
     - The move is appended to `history`.
  3. If the ray encounters an `active` arrow or `blocker`, the move is **rejected** (`blocked`):
     - Board and arrow positions remain unchanged.
     - `invalidTapCount` increments by `1`.

## Win & Stuck Detection

- **Won (`status === 'won'`)**: Every arrow on the board has `state === 'cleared'`.
- **Stuck (`status === 'stuck'`)**: Active arrows remain, but zero active arrows have a clear exit path.

## Scoring & Stars

- **3 stars**: `moveCount <= parMoves` and `hintsUsed === 0`
- **2 stars**: `moveCount <= parMoves + 2` and `hintsUsed <= 1`
- **1 star**: Any other solved completion
- **Score**: `max(100, 1000 - 50 * max(0, moveCount - parMoves) - 25 * invalidTapCount - 150 * hintsUsed)`

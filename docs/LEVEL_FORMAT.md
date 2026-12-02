# Level Format & Validation — UNARROW: THE LAST MOVE

## Schema (`version: 1`)

Levels are stored as JSON data files under `content/levels/`.

```json
{
  "id": "w1-l01",
  "version": 1,
  "worldId": "world-01",
  "difficulty": 1,
  "width": 3,
  "height": 3,
  "arrows": [{ "id": "a1", "row": 1, "col": 0, "direction": "right", "length": 1 }],
  "blockers": [{ "id": "w1", "row": 0, "col": 2, "kind": "wall" }],
  "metadata": {
    "title": "First Clearance",
    "parMoves": 2,
    "hint": "Optional player hint"
  }
}
```

### Field Constraints

- `id`: Non-empty unique string across the pack/game.
- `version`: Integer `1` (`SUPPORTED_LEVEL_VERSION`).
- `worldId`: Non-empty world identifier.
- `difficulty`: Integer in `[1, 10]`.
- `width`, `height`: Integers in `[2, 12]`.
- `arrows`: Non-empty array of `{ id, row, col, direction, length? }`.
  - `direction`: `'up' | 'down' | 'left' | 'right'`.
  - `length`: Optional integer `>= 1` (defaults to `1`).
- `blockers`: Optional array of `{ id, row, col, kind }` (`kind: 'wall'`).
- `metadata`: Optional `{ title?, parMoves?, hint?, author? }`.

## Validation Pipeline

Every level passes three automated stages via `validateLevel`:

1. **Schema (`parseLevel` / `parseLevelJson`)**: Safely rejects malformed JSON, missing fields, wrong types, or unsupported versions without throwing.
2. **Structure (`validateLevelStructure`)**: Verifies unique entity IDs, in-bounds cells (including multi-cell arrow tails), zero overlapping entities, and `parMoves >= arrows.length`.
3. **Solvability (`solveLevel`)**: Runs bounded DFS with visited-state memoization to confirm a valid clear sequence exists.

`validateLevelPack` additionally enforces unique level IDs across a pack. All files under `content/levels/` are validated automatically on every `npm test` / CI run.

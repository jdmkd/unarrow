# Level Authoring Guide — UNARROW: THE LAST MOVE

## Content Organization

```text
content/
  worlds/
    worlds.json              # Chapter metadata manifest
  levels/
    world-01/                # Chapter 01: Foundations (w1-l01 .. w1-l10)
    world-02/                # Chapter 02: Intersections (w2-l01 .. w2-l10)
```

## Authoring Workflow

1. **Choose a concept**: Introduce one clear spatial idea per level (chain dependency, wall corner, multi-cell span, or interlocking grid).
2. **Author in reverse clear order**: Start with the final arrow to exit, then place earlier arrows that block it, ensuring no two arrows or walls overlap or face each other in an unbreakable cycle.
3. **Set difficulty metadata**:
   - `difficulty`: `1–3` for Foundations, `4–7` for Intersections, `8–10` for Advanced.
   - `metadata.parMoves`: Typically equal to `minMoves` (`arrows.length`).
4. **Validate via CLI**:
   ```bash
   npm run validate:levels
   ```
   Every level must pass schema parsing, structural checks (bounds, IDs, overlaps), solvability (`solveLevel`), and deterministic replay (`replayActions`).
5. **Register in catalog**: Add the new level JSON to `src/game/levels/catalog.ts` and run:
   ```bash
   npm run validate
   ```

## Never Commit Unvalidated Levels

Both `npm run validate:levels` and `tests/integration/contentLevels.test.ts` run in CI on every push and pull request. Unsolvable, overlapping, or malformed levels will fail the build.

# Testing Strategy

## Test Categories

- `tests/unit/` — Pure deterministic game engine, movement, collision, rules, and utilities.
- `tests/integration/` — Level loading, persistence, and end-to-end simulation flows.
- `tests/property/` — Randomized/seeded invariant checks (no invalid states, deterministic replay).
- `tests/regression/` — Bug reproductions and fixed level edge cases.

## Running Tests

```bash
npm test          # Run all tests once
npm run test:watch
npm run validate  # TypeScript + ESLint + Prettier + Tests
```

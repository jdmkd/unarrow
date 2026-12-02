# Architecture — UNARROW: THE LAST MOVE

## Guiding Principles

1. **Deterministic Core**: Given the same level, initial state, and player action sequence, the puzzle engine always produces the exact same resulting state.
2. **Strict Layer Separation**: Core puzzle logic has zero dependencies on React, React Native, Expo, navigation, audio, analytics, network, or storage.
3. **Android-First, iOS-Ready**: Platform-specific concerns are isolated behind `src/platform/`.
4. **Data-Driven Levels**: Levels are versioned data files in `content/`, validated by schema and solvability checks before release.

## Directory Structure

```text
src/
  app/           # Navigation, providers, bootstrap (AppRoot)
  game/
    core/        # Pure deterministic engine (board, blocks, arrows, movement, collision, rules, solver, validation)
    simulation/  # Simulation runner and state transitions
    rendering/   # Board projection & Skia rendering layer (Phase 4+)
    input/       # Gesture-to-action mapping (Phase 5+)
    levels/      # Level loader & registry (Phase 3+)
    progression/ # Stars, unlocks, world progression (Phase 8+)
  features/      # Feature screens (home, level, levelComplete, settings, progression, achievements)
  audio/         # Sound effects abstraction (Phase 7+)
  animation/     # Animation helpers (Phase 6+)
  analytics/     # Privacy-first analytics abstraction (Phase 12+)
  persistence/   # Local save & schema migration (Phase 8+)
  services/      # App services
  platform/      # Expo & native platform adapters
  components/    # Shared UI components
  design-system/ # Tokens, typography, spacing, surfaces, theme (Phase 1+)
  utils/         # Pure utility functions
  constants/     # App identity and static constants
  types/         # Shared TypeScript definitions
content/         # Level, world, and pack JSON data
tests/           # Unit, integration, property, and regression tests
scripts/         # Level validation, build, and release scripts
docs/            # Project documentation and ADRs
```

## Runtime Data Flow

```text
Player Input -> Input Mapper -> Deterministic Game Engine -> GameState -> Render Model -> Skia / Animation Layer -> Screen
```

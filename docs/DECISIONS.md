# Architecture Decision Records (ADRs)

## ADR-001: Expo SDK 58 Managed Workflow + Development Builds

- **Decision**: Use Expo SDK 58 (`expo ~58.1.0`, React Native `0.88.1`, React `19.3.0`) with the managed/prebuild workflow (`android/` and `ios/` gitignored).
- **Reason**: Provides rapid iteration via Expo Go early on while supporting native modules (e.g., Skia, Reanimated, Gesture Handler, MMKV) cleanly via Expo Development Builds and EAS Build for Play Store AABs.
- **Alternatives**: Bare React Native CLI project; Expo Go-only.
- **Tradeoff**: Requires Expo-compatible libraries or config plugins when native modules are introduced, which is acceptable and keeps native maintenance minimal.

## ADR-002: npm as Default Package Manager

- **Decision**: Use `npm` (`package-lock.json`) as the repository's package manager.
- **Reason**: Works out-of-the-box with Expo CLI, Metro bundler, EAS Build, and GitHub Actions on both Windows and Linux without requiring symlink/hoisting workarounds (`node-linker=hoisted`).
- **Alternatives**: `pnpm`, `yarn`.
- **Tradeoff**: Slightly slower installs than `pnpm`, but eliminates Metro symlink compatibility risks.

## ADR-003: Strict TypeScript with `noUncheckedIndexedAccess`

- **Decision**: Enable `strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`, `noFallthroughCasesInSwitch: true`, and `noImplicitReturns: true` in `tsconfig.json`, and disallow `any` via ESLint (`@typescript-eslint/no-explicit-any: error`).
- **Reason**: Grid and array indexing in a deterministic puzzle engine is a common source of out-of-bounds runtime bugs; `noUncheckedIndexedAccess` forces explicit bounds checks at compile time.
- **Alternatives**: Default Expo `tsconfig.json` (`strict: true` only).
- **Tradeoff**: Slightly more explicit null/undefined narrowing when indexing arrays.

## ADR-004: Vitest for Core Engine & Unit Testing

- **Decision**: Use `vitest` for pure TypeScript unit, solver, and level-validation tests in `tests/`.
- **Reason**: Fast execution, native TypeScript support, and clean isolation from React Native runtime overhead when testing the platform-independent game engine.
- **Alternatives**: `jest` / `jest-expo`.
- **Tradeoff**: Component/UI tests added in later phases may introduce `jest-expo` or React Native Testing Library alongside Vitest if needed.

## ADR-005: Decoupled Board Layout + `react-native-svg` for Phase 4 Renderer

- **Decision**: Isolate all board geometry, responsive cell sizing, and coordinate projection in pure TypeScript (`src/game/rendering/boardLayout.ts`), and render crisp vector tiles/arrows using `react-native-svg` (`PuzzleBoard.tsx`).
- **Reason**: `react-native-svg` is pre-bundled in Expo Go and works natively on Web without CanvasKit WASM loading or custom native builds, preserving fast Web + physical Android iteration while keeping the renderer cleanly swappable with `@shopify/react-native-skia` in a future Development Build if higher-complexity canvas effects are needed.
- **Alternatives**: `@shopify/react-native-skia` immediately; nested `View` borders.
- **Tradeoff**: Very high-particle-count effects would favor Skia in a Development Build, but minimalist tile/arrow boards render crisply at 60fps in SVG.

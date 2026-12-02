# UNARROW: THE LAST MOVE

**UNARROW: THE LAST MOVE** is an original, minimalist arrow-escape logic puzzle game built with Expo, React Native, and TypeScript (Android-first, iOS-ready).

> **Project Status**: Phase 0 — Repository audit and project bootstrap complete. Gameplay is not yet implemented.

## Tech Stack

- **Platform**: Expo SDK 58 + React Native (`0.88.1`) + React (`19.3.0`)
- **Language**: TypeScript (`strict` mode + `noUncheckedIndexedAccess`)
- **Linting & Formatting**: ESLint (`eslint-config-expo`), Prettier
- **Testing**: Vitest (unit/engine tests)

## Getting Started

### Prerequisites

- Node.js 22+
- npm 11+
- Android Studio / Android Emulator or a physical Android device with Expo Go (for early UI iteration) or an Expo Development Build

### Installation

```bash
npm install
```

### Running the App

```bash
npm start          # Start Expo dev server
npm run android    # Launch on Android
npm run ios        # Launch on iOS (macOS)
npm run web        # Launch on Web
```

### Verification Commands

```bash
npm run typecheck      # TypeScript strict typecheck
npm run lint           # ESLint check
npm run format:check   # Prettier check
npm test               # Run unit tests
npm run validate       # Run all checks sequentially
```

## Architecture Overview

- `src/game/core/` — Platform-independent deterministic puzzle engine, solver, and validators (no React/Expo/UI dependencies).
- `src/game/` — Simulation, rendering, input handling, level loading, and progression.
- `src/features/` — Screen-level feature modules (`home`, `level`, `levelComplete`, `settings`, `progression`, `achievements`).
- `src/platform/` — Isolated Expo/native platform abstractions.
- `content/` — Versioned level, world, and pack data.
- `tests/` — Unit, integration, property, and regression test suites.
- `docs/` — Architecture, ADRs, testing, IP/asset policy, and roadmap.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/DECISIONS.md](docs/DECISIONS.md) for details.

## Contributing & Security

- Read [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before opening a pull request.
- Report security vulnerabilities privately as described in [SECURITY.md](SECURITY.md).
- Licensed under the [MIT License](LICENSE).

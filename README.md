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

### Running & Testing the App

#### Quick Commands

```bash
npm start          # Start Expo dev server (QR code for Expo Go + shortcuts for web/Android/iOS)
npm run web        # Launch on desktop web via Metro (npx expo start --web)
npm run android    # Launch on Android emulator or USB-connected device (npx expo start --android)
npm run ios        # Launch on iOS simulator (macOS only)
```

#### 1. Desktop Web Browser

```bash
npm run web
# or
npx expo start --web
```

Expo uses the Metro web bundler (`react-native-web`, `react-dom`, `@expo/metro-runtime`) so the web app shares a single TypeScript codebase with Android.

#### 2. Physical Android Device (Expo Go)

1. Install **Expo Go** on your Android phone from the Google Play Store (compatible with Expo SDK 58).
2. Connect your computer and Android phone to the **same Wi-Fi / LAN network**.
3. Start the dev server:
   ```bash
   npm start
   ```
4. Open **Expo Go** on your Android phone and scan the QR code shown in the terminal.

**Troubleshooting LAN Connectivity (Tunnel Mode):**

If your phone cannot reach your computer over LAN (e.g., corporate Wi-Fi, client isolation, or Windows firewall), start Expo in tunnel mode:

```bash
npx expo start --tunnel
```

Note: Tunnel mode may prompt to install `@expo/ngrok` if not already available, and is slower than direct LAN.

#### 3. Android Emulator / USB-Connected Device

If Android Studio / `adb` is configured with a running emulator or a phone connected via USB (with USB debugging enabled):

```bash
npm run android
# or
npx expo start --android
```

#### 4. iOS (Simulator or Physical iPhone)

- **macOS (iOS Simulator)**: Run `npm run ios`.
- **Windows / Linux / macOS (Physical iPhone)**: Run `npm start` and scan the QR code with the **Expo Go** iOS app (over the same Wi-Fi/LAN or `--tunnel`).

#### Expo Go Limitations & When a Development Build Is Needed

Expo Go is intended for early UI/gameplay iteration when all dependencies are included in the Expo Go runtime. A **custom Expo Development Build** (`npx expo run:android` or EAS Build) is required when:

- Adding custom native modules not bundled in Expo Go (for example, `react-native-mmkv` or custom native plugins/code).
- Testing native Android configurations, custom splash/icon behavior, or Play Store release AABs.
- Validating production performance and native integrations before release.

### Automated Tests & Code Quality Checks

```bash
npm test                 # Run Vitest unit tests
npm run typecheck        # Strict TypeScript check (tsc --noEmit)
npm run lint             # ESLint check
npm run format:check     # Prettier formatting check
npm run validate         # Run typecheck, lint, format:check, and tests
npx expo install --check # Verify Expo SDK dependency compatibility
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

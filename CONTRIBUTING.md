# Contributing to UNARROW: THE LAST MOVE

Thank you for your interest in contributing to **UNARROW: THE LAST MOVE**.

## Development Workflow

1. Fork the repository and create a branch from `main` (`feature/*`, `fix/*`, `refactor/*`, `docs/*`).
2. Install dependencies with `npm install`.
3. Make focused, minimal changes aligned with the current phase and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
4. Ensure all checks pass before opening a pull request:
   ```bash
   npm run validate
   ```
5. Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `test:`, `docs:`, `chore:`, `refactor:`, `perf:`).

## Non-Negotiable Rules

Contributors must **not**:

- Add unlicensed or copyrighted competitor assets, levels, names, or code (see [docs/IP_AND_ASSET_POLICY.md](docs/IP_AND_ASSET_POLICY.md)).
- Commit secrets, keystores, `.env` files, or credentials.
- Bypass tests, typecheck, or lint rules (e.g., do not introduce `any` without a documented reason).
- Break the versioned level schema or silently alter deterministic game rules.
- Add tracking or analytics without explicit documentation.

## Pull Request Checklist

- Describe what changed and why.
- Include unit/regression tests for logic changes.
- Attach screenshots or screen recordings for UI changes.
- Note any performance impact or new dependencies.

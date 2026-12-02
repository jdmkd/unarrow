# Security Policy

## Reporting a Vulnerability

**Do not report security vulnerabilities in public GitHub issues or pull requests.**

If you discover a security vulnerability in **UNARROW: THE LAST MOVE**, please report it privately to the maintainers (for example, via GitHub Security Advisories / Private Vulnerability Reporting on this repository).

Please include:

- A clear description of the vulnerability and potential impact.
- Steps to reproduce or a minimal proof of concept.
- Affected version or commit hash.

## Security Standards for Contributors

- Never commit Android keystores (`*.jks`, `*.keystore`), signing certificates (`*.p8`, `*.p12`, `*.key`), API keys, or `.env` files.
- All level and remote data must be treated as untrusted input and validated against strict schemas before use.
- Production builds must disable internal debug tools and never expose stack traces or secrets to users.

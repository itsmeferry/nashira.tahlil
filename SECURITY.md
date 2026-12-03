# Security Policy

## Reporting a vulnerability

Please report suspected security vulnerabilities through GitHub's private vulnerability reporting feature when it is enabled for this repository.

Do not disclose credentials, API keys, access tokens, personal data, or exploit details in public issues or pull requests.

## Secret handling

- Never commit real API keys, passwords, access tokens, signing keys, or production credentials.
- Keep local environment files out of version control. Only sanitized examples such as `.env.example` may be committed.
- Rotate any credential that may have been exposed; removing it from the latest commit does not invalidate it.
- Use GitHub Actions secrets or the relevant hosting provider's secret manager for CI and deployment credentials.

## Supported scope

This policy applies to the NASHIRA repository and its maintained application code.

# NASHIRA v2.0 — Phase 02A Repository & Build Governance

**Status:** IN_PROGRESS  
**Repository:** `itsmeferry/nashira.tahlil`  
**Default branch:** `main`  
**Working branch:** `feature/phase-02a-repository-governance`  
**Baseline commit:** `42aa58db016f872c9eb43df20f98dfd131f3f214`  
**Owner:** `itsmefsw`

> This document establishes the v2.0 governance baseline for the active repository. It supersedes conflicting legacy planning statements for future work; it does not delete historical documentation or imply that the v2.0 architecture has already been implemented.

## 1. Repository identity and scope

The sole active repository for this work is:

- `https://github.com/itsmeferry/nashira.tahlil`

Do not create commits, branches, or changes in `itsmeferry/NASHIRA` for this project.

The inspected repository is currently a React 19 + TypeScript + Vite web/PWA application with Capacitor-based Android packaging. The current tree includes `src/`, `shared/`, `content/`, `docs/`, `tests/`, and `.github/workflows/release-apk.yml`. There is no checked-in standalone Kotlin/Jetpack Compose Android application or backend implementation in the inspected baseline.

## 2. Approved v2.0 architecture decisions

The following decisions were approved by the Product Owner in the v2.0 technical-design baseline. They are architecture targets, not claims about existing implementation.

| ADR | Decision | Approved baseline |
|---|---|---|
| ADR-022 | Backend target | Supabase: PostgreSQL, Auth, RLS, Storage, Realtime and Edge Functions where justified |
| ADR-023 | Identity | Email/password, email verification and account recovery as initial authentication |
| ADR-024 | Tenancy | Hybrid model: private personal space plus optional Community Workspace |
| ADR-025 | Data and synchronization | Online-first; Android Room is a local cache. Sync uses an outbox, operation IDs, server revisions, retry/backoff, tombstones and explicit conflict policies |
| ADR-026 | Web hosting | Provider remains open; keep deployment architecture portable |
| ADR-027 | Religious content | Dataset-specific sources and licenses remain open; only sourced, authorized and verified content may be published |
| ADR-028 | Android SDK | Compile SDK 37 toolchain; target SDK 37 only after behavior-change testing and QA |

### 2.1 Open decisions — do not assume

- **ADR-029:** Supabase region and production plan.
- **ADR-030:** Community Workspace invite/join policy.
- **ADR-031:** Data retention and account deletion policy.

No paid cloud project, billing activation, production migration, or irreversible data operation is authorized by this document.

## 3. Product and platform target

The v2.0 product direction is **NASHIRA — Your Islamic Companion**.

- **Android:** native Kotlin + Jetpack Compose.
- **Web:** React + TypeScript.
- **Backend:** Supabase, subject to the approved ADRs and unresolved production decisions.
- **Data model:** shared domain contracts and content schemas where appropriate; platform-native presentation and persistence.
- **Connectivity:** online-first with resilient local cache and explicit offline/error states.
- **Community:** optional Community Workspace; not a prerequisite for personal use.

The current Capacitor Android packaging path is legacy/current-state infrastructure. It must not silently be treated as the final native Android architecture. Any migration from Capacitor to Kotlin/Compose must be staged, documented, testable, and preserve the existing web app until the replacement is validated.

## 4. Repository and branch governance

1. Never commit directly to `main` for implementation work.
2. Create a scoped feature branch from the latest `main` for each approved work package.
3. Keep commits small and purpose-specific; use descriptive conventional commit messages where practical.
4. Do not force-push or rewrite shared history.
5. Do not merge a pull request without explicit Owner approval.
6. Keep secrets, signing keys, service-role keys, personal access tokens, and production credentials out of source control, issues, logs, and chat.
7. Use placeholders in `.env.example`; validate required environment variables at startup/build time.
8. Do not add production data, personal data, or unverified religious content as fixtures.
9. Preserve existing user work. Prefer additive migrations and compatibility adapters over destructive rewrites.
10. Record architecture changes in an ADR before implementation when they alter security, data ownership, sync, platform boundaries, or deployment.

Repository branch protection and required status checks are not asserted as configured. They must be verified separately in GitHub repository settings; the creation of this branch does not configure protection rules.

## 5. Build and CI baseline — observed state

The Owner approved npm as the sole package manager on 2026-12-03. The repository now declares Node.js `>=22` and npm `>=10 <12`; `.npmrc` sets `legacy-peer-deps=true` so dependency resolution is consistent with the existing CI install behavior. The authoritative npm lockfile is still pending generation and verification.

The inspected `package.json` currently declares:

- Package version: `0.0.10-beta`
- Runtime: React 19, Vite 8, TypeScript 7
- Scripts: `npm run lint`, `npm test`, `npm run build`
- Test runner: `tsx --test tests/*.test.ts`

The repository contains `bun.lock`, but the inspected GitHub Actions workflow installs with `npm install --legacy-peer-deps`. No `package-lock.json` was present in the root tree at the inspected baseline. This is a reproducibility risk: the package manager and committed lockfile must be standardized before treating CI builds as deterministic.

The workflow currently:
- runs on pushes to `main`, version tags, and manual dispatch;
- runs lint, tests and Vite build;
- dynamically installs Capacitor packages;
- downloads adhan audio from external URLs during CI;
- regenerates the Android project during CI and builds a debug APK.

These steps are observations of the current workflow, not endorsements of the release process. Before production release, pin dependencies and external assets, verify source licenses and checksums, separate debug from signed release builds, and make artifact provenance reproducible.

### 5.1 Version source of truth

At the inspected baseline, `package.json` reports `0.0.10-beta`, while parts of `README.md` and older documentation still mention earlier versions. Until version metadata is consolidated, `package.json` is the current web package version source; release tags and generated APK metadata must be checked independently. Do not infer that every displayed version string is synchronized.

## 6. Migration and compatibility rules

- Treat the existing React/Capacitor application as the current production/beta codebase until a replacement is proven.
- Do not remove or rename current features as part of repository setup.
- Introduce new backend/API contracts behind typed interfaces and environment configuration.
- Keep secrets server-side. Never expose Supabase service-role credentials in Web or Android clients.
- Apply least-privilege Row Level Security to every user-owned and workspace-owned table before enabling client access.
- Every schema change must include a migration, rollback/recovery notes where feasible, and tests.
- Sync operations must be idempotent and traceable; do not use blind whole-record overwrites for concurrent user data.
- Anonymous/local data must have an explicit account-claim/import path before it is associated with a signed-in user.
- Published religious content must carry source, license/permission, version, reviewer and verification status. Only `VERIFIED` content may be published.

## 7. Phase 02 execution sequence

| Work package | Scope | Exit condition |
|---|---|---|
| 02A | Repository/build governance | Branch policy, build reproducibility plan, environment/secrets policy and migration boundaries documented |
| 02B | Android native foundation | Kotlin/Compose baseline, SDK 37 toolchain, adaptive UI, accessibility, RTL and system behavior validated |
| 02C | Web foundation | React/TypeScript architecture aligned with v2.0 contracts and production build validated |
| 02D | Backend and identity | Supabase schema, Auth and RLS validated in a non-production environment |
| 02E | Cloud sync and local cache | Account + sync vertical slice with idempotency, retries and conflict handling tested |
| 02F | Migration and security | Existing user data migration, privacy, deletion and security tests validated |

No production cutover or merge to `main` is implied by completing an individual work package.

## 8. Phase 02A completion checklist

- [x] Confirm active repository and default branch.
- [x] Create isolated Phase 02A feature branch from `main`.
- [x] Record approved v2.0 ADR baseline and unresolved decisions.
- [x] Record current build/lockfile and release-workflow risks.
- [x] Approve npm as the sole package manager; declare Node.js >=22 and npm >=10 <12; standardize peer-dependency resolution via `.npmrc`.
- [ ] Generate and commit `package-lock.json` using `npm install --package-lock-only` (then verify clean `npm ci`).
- [ ] Add environment validation and safe example configuration.
- [ ] Define CI checks for pull requests and feature branches.
- [ ] Verify branch protection / required checks in GitHub settings.
- [ ] Owner review of Phase 02A deliverables before proceeding to 02B implementation.

**Current status:** governance baseline documented; build-system remediation and GitHub rules verification remain open. No application feature code, production backend, billing configuration, or production data has been changed by this work package.

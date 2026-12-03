# NASHIRA v2.0 — Phase 02A Repository & Build Governance

**Status:** COMPLETE — OWNER_APPROVED  
**Repository:** `itsmeferry/nashira.tahlil`  
**Default branch:** `main`  
**Working branch:** `feature/phase-02a-repository-governance`  
**Audited feature HEAD:** `532309a0fe25620aceaf156cc8e2120465105ce4`  
**Baseline / merge base:** `42aa58db016f872c9eb43df20f98dfd131f3f214`  
**Owner:** `itsmefsw`  
**Audit date:** 2026-12-03

> This document records the repository governance implementation and evidence observed for Phase 02A. It does not assert that the feature branch has been merged, that the current main/feature divergence is resolved, or that Phase 02B implementation is authorized.

## 1. Repository identity and scope

The active repository is:

- https://github.com/itsmeferry/nashira.tahlil

The working branch for this work package is `feature/phase-02a-repository-governance`. Do not create commits, branches, or changes in the legacy repository `itsmeferry/NASHIRA` for this work.

The inspected application tree is a React 19 + TypeScript + Vite web/PWA application with Capacitor-based Android packaging. The repository includes `src/`, `shared/`, `content/`, `docs/`, `tests/`, and Android release workflow configuration. The v2.0 native Android architecture described below is a target, not a claim that a standalone Kotlin/Jetpack Compose app is already implemented.

## 2. Approved v2.0 architecture decisions

The following decisions were approved in the v2.0 technical-design baseline. They remain architecture targets and must not be represented as already implemented:

| ADR | Decision | Approved baseline |
|---|---|---|
| ADR-022 | Backend target | Supabase: PostgreSQL, Auth, RLS, Storage, Realtime and Edge Functions where justified |
| ADR-023 | Identity | Email/password, email verification and account recovery |
| ADR-024 | Tenancy | Hybrid: private personal space plus optional Community Workspace |
| ADR-025 | Data and synchronization | Online-first; Android Room local cache; outbox, operation IDs, server revisions, retry/backoff, tombstones and explicit conflict policies |
| ADR-026 | Web hosting | Provider remains open; preserve deployment portability |
| ADR-027 | Religious content | Dataset sources and licenses remain open; publish only sourced, authorized and verified content |
| ADR-028 | Android SDK | Compile SDK 37 toolchain; target SDK 37 only after behavior-change testing and QA |

### 2.1 Open decisions — do not assume

- ADR-029: Supabase region and production plan.
- ADR-030: Community Workspace invite/join policy.
- ADR-031: Data retention and account deletion policy.

No paid cloud project, billing activation, production migration, or irreversible data operation is authorized by this document.

## 3. Product and platform target

The v2.0 product direction is **NASHIRA — Your Islamic Companion**.

- Android target: native Kotlin + Jetpack Compose.
- Web target: React + TypeScript.
- Backend target: Supabase, subject to approved ADRs and unresolved production decisions.
- Connectivity target: online-first with resilient local cache and explicit offline/error states.
- Community target: optional Community Workspace; not a prerequisite for personal use.

The current Capacitor Android packaging path is current/legacy infrastructure and must not silently be treated as the final native Android architecture. Migration must be staged, documented, testable, and preserve the existing web app until its replacement is validated.

## 4. Repository and branch governance

The repository now has a classic branch protection rule named for pattern `main`. The Owner supplied a GitHub settings screenshot showing that the saved rule appears under **Branch protection rules** and currently applies to one branch. The configured rule shown in the settings includes:

- Pull requests required before merging.
- Required approvals disabled (no second reviewer is required).
- Required status checks enabled:
  - `Clean install, typecheck, tests, and production build`
  - `Scan repository history for exposed secrets`
- Branches must be up to date before merging.
- `Do not allow bypassing the above settings` enabled.
- Force pushes and branch deletions disabled.
- Conversation resolution, signed commits, linear history, deployments and lock-branch requirements disabled.

The rule is confirmed as saved by the Owner-provided GitHub settings screenshot. The connected GitHub integration did not independently verify the protection endpoint; do not describe that as an API-verified result.

Repository operating rules:

1. Do not commit implementation work directly to `main`.
2. Use scoped feature branches and keep commits purpose-specific.
3. Do not force-push or rewrite shared history.
4. Do not merge a pull request without explicit Owner approval.
5. Keep secrets, signing keys, service-role keys, personal access tokens and production credentials out of source control, issues, logs and chat.
6. Keep local environment files out of version control; only sanitized examples may be committed.
7. Record architecture changes in an ADR before implementation when they alter security, data ownership, synchronization, platform boundaries or deployment.
8. Preserve existing user work; prefer additive, reversible changes over destructive rewrites.

## 5. Build and CI baseline — verified state

The Owner approved npm as the sole package manager. The package declares Node.js `>=22` and npm `>=10 <12`; `.npmrc` sets `legacy-peer-deps=true`. A committed npm lockfile exists on the Phase 02A feature branch and uses lockfile version 3. The feature-branch quality workflow completed `npm ci` successfully.

The inspected `package.json` declares:

- Package version: `0.0.10-beta`.
- Scripts: `npm run lint`, `npm test`, and `npm run build`.
- Type checking: `tsc --noEmit`.
- Test runner: `tsx --test tests/*.test.ts`.

### 5.1 Pull request workflow policy

The npm quality workflow uses a selective `paths` filter for pushes to the Phase 02A feature branch. The `pull_request` trigger targeting `main` intentionally has no `paths` filter, so the required npm quality check runs for every PR to `main`, including documentation-only changes. Manual `workflow_dispatch` remains available.

The secret scanning workflow runs on feature-branch pushes, pull requests targeting `main`, and manual dispatch. It checks repository history using Gitleaks.

### 5.2 Verified GitHub Actions evidence

Both required workflows completed successfully on feature HEAD `532309a0fe25620aceaf156cc8e2120465105ce4`:

| Workflow | Run | Result | Evidence |
|---|---:|---|---|
| NASHIRA npm Quality Checks | #2 | Success | https://github.com/itsmeferry/nashira.tahlil/actions |
| NASHIRA Secret Scan | #3 | Success | https://github.com/itsmeferry/nashira.tahlil/actions |

The npm quality job's successful steps included clean dependency installation, TypeScript type checking, automated tests and production build. The secret scan job successfully checked out repository history and ran Gitleaks.

## 6. Security and repository configuration

The following files were inspected on the Phase 02A feature branch:

- `.gitignore`: ignores `.env*` and explicitly allows `.env.example`.
- `.env.example`: contains placeholder values, not production credentials.
- `.npmrc`: sets `legacy-peer-deps=true`.
- `SECURITY.md`: documents vulnerability reporting guidance and secret-handling expectations.
- `.github/dependabot.yml`: configures weekly npm and GitHub Actions dependency updates.
- `.github/workflows/secret-scan.yml`: configures Gitleaks history scanning.
- `.github/workflows/npm-quality.yml`: configures npm CI checks for pushes and PRs.

A successful Gitleaks run is evidence that the configured scan completed without reporting a failing result for that run. It is not a guarantee that no credential has ever been exposed; any suspected exposed credential must be revoked/rotated independently.

## 7. Controlled synchronization with main

The feature branch was reconciled with the latest `main` commit `aa8fe44eee9c92ba04169086515091931b13f830` using a two-parent merge commit. The merge commit is `2766cdedf73a1f0cd4282dd84e89315426297bdb`; its parents are the prior feature HEAD and the latest main HEAD.

The only main-side change since the recorded merge base was a zero-byte `package-lock.json`. The conflict was resolved by retaining the populated feature-branch lockfile (blob SHA `2e1da20b8e33e8ca9cd37703304d9359a0ef5a49`, lockfile version 3, 319,702 characters). The empty main-branch lockfile (blob SHA `e69de29bb2d1d6434b8b29ae775ad8c2e48c5391`) was not carried forward.

Post-synchronization compare result: feature branch is 15 commits ahead and 0 commits behind `main`; compare status is `ahead`. The merge base is now the current `main` HEAD. The feature branch remains separate; no PR was merged and `main` was not modified.

The npm quality workflow file received a comment-only governance annotation to cause fresh push-triggered runs while preserving the approved trigger behavior. Post-synchronization validation completed successfully on commit `e6712e36d0659392192ee3081aa8b8fd0bc6dbd5`: NASHIRA npm Quality Checks run #3 and NASHIRA Secret Scan run #6 both completed with conclusion `success`. The subsequent commit `75b90669c09bd9ecf59e34d5107e35294e56bd46` changed only this governance document; no application or workflow code changed after those successful checks.

No merge to `main` was performed as part of this synchronization.

## 8. Phase 02A completion checklist

- [x] Confirm active repository and default branch.
- [x] Create isolated Phase 02A feature branch from the recorded baseline.
- [x] Record approved v2.0 ADR baseline and unresolved decisions.
- [x] Approve npm as the sole package manager and declare supported Node/npm ranges.
- [x] Commit npm lockfile on the feature branch and verify clean `npm ci` in CI.
- [x] Add safe `.env.example` and ignore local environment files.
- [x] Add npm quality workflow and verify lint/typecheck, tests and production build.
- [x] Add repository-history secret scanning and verify Gitleaks workflow.
- [x] Add Dependabot configuration and `SECURITY.md`.
- [x] Configure branch protection for `main`; saved rule confirmed by Owner-provided screenshot.
- [x] Make npm quality checks unconditional for PRs targeting `main`.
- [x] Verify both required workflow runs succeed on feature HEAD `532309a`.
- [x] Reconcile feature branch with the latest `main` and resolve the empty/populated `package-lock.json` add/add conflict while retaining the populated lockfile.
- [x] Re-run both required workflows after branch synchronization and confirm success (npm Quality Checks #3 and Secret Scan #6, both successful on `e6712e3`).
- [x] Owner final sign-off — explicitly approved by the Owner in ChatGPT on 2026-12-03; Phase 02A declared COMPLETE.

**Current disposition:** Phase 02A — Repository & Build Governance is **COMPLETE**, following explicit Owner approval on 2026-12-03. Repository governance configuration is implemented, the feature branch is synchronized with `main` (18 commits ahead / 0 behind at the recorded audit), and both required post-synchronization workflows passed. This approval closes Phase 02A only; it does not authorize application implementation, backend provisioning, production migrations, or merging to `main`.

No application feature implementation, production backend, billing configuration, production data migration, or merge to `main` is authorized by this document.

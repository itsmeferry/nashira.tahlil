# NASHIRA v2.0 — Phase 02B Technical Foundation Audit

**Status:** SOURCE_AUDIT_DRAFT_READY — OWNER_REVIEW_REQUIRED  
**Repository:** `itsmeferry/nashira.tahlil`  
**Audit branch:** `feature/phase-02b-technical-foundation-audit`  
**Audit base:** Phase 02A completed feature branch  
**Owner:** `itsmefsw`  
**Audit date:** 2026-12-03

> Scope: inspect the repository's actual source and compare it with the latest Owner-approved NASHIRA v2.0 direction. This is an audit and migration-planning document only. It does not authorize feature implementation, backend provisioning, production migrations, or a merge to `main`.

## 1. Phase transition and authority

Phase 02A — Repository & Build Governance was explicitly approved as **COMPLETE** by the Owner on 2026-12-03. Its final evidence is recorded in `docs/PHASE_02A_REPOSITORY_GOVERNANCE.md`.

This branch begins Phase 02B as a separate, isolated workstream. No Phase 02B application implementation has been started.

Latest approved product/platform direction to preserve:

- Android Native is the official Android platform: Kotlin + Jetpack Compose + Material 3.
- React + TypeScript remains a separate Web platform; it is not the Android implementation.
- Android target baseline: Android 17 / API 37 toolchain, subject to the approved SDK policy and device-behavior QA.
- Account and cloud synchronization are included in the Core release.
- Supabase is approved only as a non-production POC candidate; production provider remains undecided (ADR-02B-002).
- Authentication design: email/password plus Google Sign-In.
- Community Workspace creation: user request followed by authorized administrator approval/rejection.
- Preserve the NASHIRA design authority (OPEN-001, Option C); WargaKITA-17 is supplementary only.
- Do not publish religious content without traceable sources and human review.
- Phase progression requires audit and explicit Owner approval.

Where older repository documents disagree with these decisions, treat the newer explicit Owner decisions as controlling and record the document drift for correction. Do not silently treat old documentation as current.

## 2. Actual repository inventory

The audited source is the Phase 02B branch created from the completed Phase 02A feature branch.

| Area | Actual source evidence | Finding |
|---|---|---|
| Web application | `src/`, `src/main.tsx`, `src/App.tsx` | React + TypeScript + Vite application exists |
| Styling/design | Tailwind CSS v4, `src/design-system/`, `shared/design-tokens/` | Existing Web design system and tokens |
| Android native | No committed `android/`, `app/`, `settings.gradle(.kts)`, or Kotlin source in repository tree | Native Kotlin/Compose project is not present in the audited branch |
| APK pipeline | `.github/workflows/release-apk.yml` | Workflow installs Capacitor packages transiently, deletes `android/`, runs `npx cap add android` and `npx cap sync android` |
| Package manager | `package.json`, `package-lock.json`, `.npmrc`, and also `bun.lock` | npm is the approved package manager; presence of `bun.lock` is repository hygiene drift to review |
| Local application persistence | `src/App.tsx`, `src/hooks/*`, service modules | Current Web app uses `window.localStorage` for application state/settings |
| IndexedDB | No IndexedDB/Dexie/idb persistence implementation found in the audited source inventory | Not implemented in the inspected branch |
| Android persistence | No Room entities/DAO/database or DataStore implementation | Not implemented |
| Backend/auth | No Supabase client, auth integration, backend service, migration directory, or Edge Function source found in repository tree | Account/cloud backend not implemented; provider remains an open decision |
| Shared domain contract | `shared/domain/models.ts`, `shared/schemas/domain.schema.json` | TypeScript contracts exist; Kotlin parity and runtime persistence adapters do not |
| Religious content | `src/data/yasinData.ts`, `tahlilData.ts`, `mcDoaData.ts`; `content/*/template.json` | App-bundled TypeScript content exists alongside blank governance templates; human review/source status needs dedicated audit |

The repository tree contained 192 entries at the time of inspection and no `android/`, `supabase/`, `gradle/`, or Kotlin source directory.

## 3. Source-level findings

### 3.1 Android platform mismatch — critical migration item

The current APK workflow is not a native Kotlin/Compose build:

1. It installs Capacitor packages using `npm install --no-save`.
2. It writes a temporary `capacitor.config.json`.
3. It runs `rm -rf android`.
4. It generates a new Android project with `npx cap add android`.
5. It synchronizes the Web build into that generated Android project.
6. It builds/releases the generated APK.

Therefore, the current APK path packages the React Web application inside a Capacitor WebView. It does not compile a committed Kotlin + Jetpack Compose application. The workflow must not be used as evidence that native Android implementation exists.

### 3.2 Web persistence does not meet the v2.0 cross-platform data target

`src/App.tsx` hydrates and persists officers, schedules, activity history, rotation queues, bookmarks, reading preferences, language, onboarding and notification-related settings through `localStorage`.

No IndexedDB adapter or Android Room/DataStore implementation was found in the audited tree. The existing TypeScript model comments describe future IndexedDB/Room parity, but those comments are not implementation evidence.

A migration plan must define:
- Web durable storage adapter (IndexedDB or another explicitly approved mechanism).
- Android Room entities, DAO, migrations and DataStore preferences.
- Shared serialization/validation contract.
- Import/export and backward compatibility from existing localStorage keys.
- Conflict and recovery behavior when account/cloud sync is enabled.

### 3.3 Account, backend and cloud synchronization are absent

No backend SDK/client, authentication flow, server schema/migration, row-level security policy, storage bucket policy, or sync worker was found in the inspected repository tree.

Account and cloud sync are in the approved Core release direction. The Owner has now approved Supabase only as a non-production POC candidate, with email/password plus Google Sign-In as the authentication design and request-plus-admin-approval for Community Workspace creation. Production provider selection remains open. The earlier Supabase references are not evidence of provisioning or implementation.

No credentials, cloud project, billing plan, or production database should be created during this audit.

### 3.4 Documentation drift — must be reconciled before implementation

The following older repository statements conflict with the latest approved pivot:

- `docs/DECISIONS.md` DEC-001 describes the initial live React PWA strategy as the platform baseline.
- `docs/ARCHITECTURE.md` describes Android Native as a later phase and documents the older Web PWA/Android split.
- `docs/MASTER_BUILD.md` identifies the initial product model as single-device, no mandatory login, offline-first, and says Android Native scaffolding is deferred.
- `docs/PRODUCT_CONCEPT.md` says no mandatory account registration and no mandatory cloud backend for the initial release.
- `docs/ROADMAP.md` still describes Phase 02 as React UI implementation and Phase 06 as Android Native parity.

These documents predate or fail to encode the approved v2.0 pivot. They must be reconciled into one authoritative PRD v2.0, Architecture v2.0, ADR register and Roadmap v2.0 before implementation begins. Do not simply edit the old phase labels without traceability to the approved product requirements.

### 3.5 Religious content requires separate source/review validation

The actual app-bundled data modules contain substantive Arabic, Latin transliteration and Indonesian translations. For example, `src/data/yasinData.ts` declares a Mushaf/translation source and marks text layers as verified, while sequence remains pending and reviewer/review date are null. `src/data/tahlilData.ts` and `src/data/mcDoaData.ts` contain their own source declarations and validation states.

The separate `content/*/template.json` files are intentionally blank templates with `draft` status and pending validation. The existence of a source declaration or a `verified` flag in code is not by itself independent evidence of editorial approval. Phase 03 must reconcile every published record against an approved source and a named human review process. This Phase 02B audit does not modify or publish content.

## 4. Approved direction vs actual implementation

| Capability | v2.0 direction | Actual audited state |
|---|---|---|
| Android | Kotlin + Jetpack Compose + Material 3 | Capacitor-generated WebView APK; no native source |
| Web | Separate React + TypeScript platform | Existing React + TypeScript app |
| Android SDK | API 37 / Android 17 baseline | No committed native Gradle project to verify |
| Local data | Room + DataStore on Android | No native persistence implementation |
| Web data | Durable structured local storage | localStorage in current app |
| Account | Included in Core release | No authentication implementation found |
| Cloud sync | Included in Core release | No sync engine/server integration found |
| Backend provider | Requires Owner decision | Not selected in latest pivot context |
| Content | Sourced, reviewed, versioned | Bundled data and blank templates coexist; review traceability incomplete |

## 5. Proposed Phase 02B work packages

These are audit/design deliverables, not implementation authorization.

1. **02B.1 — Source-to-PRD traceability:** map current files/features/data to the approved NASHIRA v2.0 PRD; identify keep, migrate, rewrite, retire and unresolved items.
2. **02B.2 — Platform boundary & migration map:** define the separation of Android Native Kotlin/Compose and Web React; map current Capacitor/WebView functions to native equivalents or Web-only responsibilities.
3. **02B.3 — Identity/backend decision record:** compare provider candidates, document authentication, account lifecycle, authorization, privacy and cost implications; Owner has selected Supabase for non-production POC only, email/password plus Google Sign-In, and request-plus-admin-approval for Community Workspace creation. Provisioning remains prohibited.
4. **02B.4 — Data architecture:** define shared domain contracts, Room schema/migrations, Web IndexedDB schema, server data model, RLS/authorization policy, backup/export and legacy localStorage migration.
5. **02B.5 — Synchronization design:** define outbox, operation IDs/idempotency, server revisions, retry/backoff, tombstones, conflict policy, offline-first behavior and account recovery.
6. **02B.6 — Native/Web build foundations:** specify Android Gradle/Kotlin/Compose toolchain and independent Web build/deployment without starting implementation.
7. **02B.7 — Acceptance & verification plan:** define architecture tests, migration tests, auth/security tests, offline/sync tests, platform parity and release gates.

## 6. Blocking decisions and constraints

- Production backend provider: unresolved; Supabase is approved for non-production POC documentation only. Provisioning requires separate Owner approval.
- Cloud data ownership, privacy/retention, account deletion and recovery: must be specified before production data design is approved.
- Existing localStorage migration: exact key inventory, versioning and import behavior need source-level mapping.
- Native Android implementation: no Kotlin project exists in the audited tree; migration/build plan is required.
- Existing content: editorial verification and licensing must be independently documented before publication.
- The old roadmap and architecture docs must be reconciled with the newer v2.0 decisions.

## 7. Phase 02B exit criteria

- [ ] Complete source-to-PRD traceability matrix.
- [ ] Complete Capacitor/WebView-to-native migration map.
- [ ] PRD v2.0, Architecture v2.0, ADR register and Roadmap v2.0 reconciled and internally consistent.
- [ ] Backend/authentication provider decision documented by Owner.
- [ ] Data model, storage, account, cloud sync and migration designs reviewed.
- [ ] Android and Web build/test acceptance criteria documented.
- [ ] Security, privacy, content provenance and data migration risks recorded.
- [ ] Owner explicitly approves the Phase 02B audit/design package before implementation.

## 8. Current disposition

**Phase 02A:** COMPLETE — Owner approved 2026-12-03.

**Phase 02B:** SOURCE_AUDIT_DRAFT_READY — initial source findings, traceability matrix and platform migration blueprint are documented in `docs/PHASE_02B_TRACEABILITY_AND_PLATFORM_MIGRATION.md`. Owner review is required before finalizing PRD v2.0, Architecture v2.0, ADR register and Roadmap v2.0. No application code, Kotlin/Compose project, backend, authentication, cloud database, production migration or merge to `main` is authorized by this document.



## 9. Phase 02B.3 Owner decision update — 2026-12-03

The Owner's decisions are recorded in `docs/adr/ADR-02B-002-identity-auth-community-approval.md`:

- Supabase: non-production POC candidate only; production provider not selected.
- Authentication: email/password plus Google Sign-In.
- Community Workspace creation: user request, followed by approval or rejection by an authorized administrator.

This updates the provider/authentication open item in the earlier audit. It does not change the source-level finding that the repository contains no backend or authentication implementation.

**Authorization boundary:** documentation and design only. No Supabase project, database, schema, migration, OAuth client, API key, credential, billing plan, authentication integration, application code or merge to `main` is authorized. Further provisioning or implementation requires a separate explicit Owner approval.

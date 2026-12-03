# NASHIRA v2.0 — Phase 02B.1 / 02B.2 Traceability & Platform Migration Blueprint

**Status:** OWNER_DECISIONS_RECORDED — DESIGN_ONLY  
**Repository:** `itsmeferry/nashira.tahlil`  
**Branch:** `feature/phase-02b-technical-foundation-audit`  
**Prepared:** 2026-12-03  
**Authority:** Owner-approved NASHIRA v2.0 direction; Phase 02A COMPLETE

> This document maps actual repository implementation to the approved product direction and defines a proposed migration boundary. It is design/audit output only. It does not authorize feature implementation, backend provisioning, production data migration, or merging to `main`.

## 1. Executive determination

The repository currently contains a substantial React + TypeScript Web application. The Android APK workflow dynamically generates a Capacitor Android project during CI, packages the Web build in a WebView, and deletes the generated `android/` directory before regeneration. It is therefore not a persistent Kotlin + Jetpack Compose application.

The approved target architecture is two independently maintained clients:

- **Android:** Kotlin + Jetpack Compose + Material 3, native Gradle project, native lifecycle, native storage and native platform integrations.
- **Web:** React + TypeScript, independent Web build/deployment and browser-native storage/PWA capabilities.

The current Web application is a source of reusable product behavior, domain rules, content presentation and visual reference. It is not a native Android implementation. Migration must preserve product semantics while replacing platform-specific adapters.

## 2. Authority and conflict handling

### 2.1 Controlling decisions

This blueprint follows the Owner-approved direction retained in the current project context:

- Android Native is the official Android platform: Kotlin + Jetpack Compose.
- Web remains React + TypeScript as a separate platform.
- NASHIRA's own design system is authoritative (OPEN-001, Option C); WargaKITA-17 is supplementary only.
- Account and cloud synchronization belong to the Core release.
- Supabase is approved only as a non-production POC candidate; production provider remains undecided.
- Authentication design: email/password plus Google Sign-In.
- Community workspace creation follows a user-request and authorized-admin approval/rejection flow.
- Religious content must have traceable sources, validation status and human review before publication.
- No implementation begins before audit/design review and explicit Owner approval.

### 2.2 Legacy document conflicts

The current repository documents still contain older baseline statements:

| Document | Legacy statement found | Required treatment |
|---|---|---|
| `docs/PRODUCT_CONCEPT.md` | Single-device, offline-first, no mandatory login | Superseded by latest Owner-approved Core account/cloud-sync direction; retain offline behavior as a resilience requirement, not as the whole account model |
| `docs/MASTER_BUILD.md` | Initial model excludes mandatory account registration; backend not required for initial release | Reconcile with Core account/cloud sync direction; distinguish Core product scope from rollout sequencing |
| `docs/DECISIONS.md` DEC-001 | Initial Live React PWA strategy | Preserve as historical decision; add a superseding ADR for the native Android platform decision |
| `docs/ARCHITECTURE.md` | Android Native described as a later scheduled phase; IndexedDB/Room are target descriptions | Rewrite as dual-client target architecture; clearly separate implemented Web behavior from proposed target |
| `docs/ROADMAP.md` | Android Native parity scheduled in a later phase | Re-baseline phase sequencing after Owner approves the v2.0 PRD/architecture |

Do not delete historical decisions. Mark them superseded and link to the newer decision so the decision history remains auditable.

## 3. Source-to-PRD traceability matrix

Status labels:
- **Implemented:** directly evidenced in the audited source.
- **Partial:** some behavior exists, but the approved target is not met.
- **Absent:** no implementation was found in the inspected repository tree.
- **Needs validation:** source contains data/behavior but evidence or acceptance is insufficient.

| Product capability / domain | Actual source evidence | Actual status | v2.0 target | Migration disposition |
|---|---|---|---|---|
| Web client shell and navigation | `src/App.tsx`, `src/main.tsx`, `src/features/*` | Implemented | Separate React + TypeScript Web client | Retain and refactor behind Web presentation/application layers |
| NASHIRA visual system | `src/design-system/*`, `shared/design-tokens/*`, `docs/DESIGN_SYSTEM.md` | Implemented for Web; native parity absent | Material 3 native UI using NASHIRA tokens and Owner-approved design authority | Preserve tokens and design rules; define typed Kotlin token mapping and native component inventory |
| Onboarding and language preferences | `src/App.tsx` and preference state | Partial/platform-local | Cross-platform preference behavior with explicit account/local ownership | Extract preference contract; persist using Web adapter and Android DataStore |
| Officer roster and role eligibility | `shared/domain/models.ts`, `src/App.tsx`, `src/features/officers/*` | Web implementation present | Same domain semantics on Web and Android | Reuse domain definitions as specification; implement Kotlin domain models/use cases; preserve stable IDs |
| Four official roles (MC, Yasin, Tahlil, Doa) | `shared/domain/models.ts`, `src/data/*` | Implemented in Web model/data | Identical role vocabulary across clients | Freeze role keys in versioned cross-platform contract |
| Schedule/calendar and assignments | `shared/domain/models.ts`, `src/features/schedule/*`, `src/App.tsx` | Web implementation present | Cross-platform schedules and assignment behavior | Map to use cases and persistence model; maintain assignment snapshot semantics |
| Rotation queues | `shared/domain/models.ts`, `src/App.tsx` | Web implementation present | Deterministic rotation across clients/devices | Specify queue mutation, skipped officers, duplicate prevention and concurrent edits before sync implementation |
| Activity history | `shared/domain/models.ts`, `src/App.tsx` | Web implementation present | Durable, auditable history | Preserve immutable assignment snapshots and event status; define retention/deletion rules |
| Reading progress and bookmarks | `shared/domain/models.ts`, `src/App.tsx` | Web/local state present | Cross-platform personal reading state | Define account-owned vs device-local fields; migrate current keys |
| Backup archive | `shared/domain/models.ts`, `shared/schemas/domain.schema.json` | Contract exists; end-to-end parity requires verification | Versioned import/export and recovery | Retain versioned envelope; specify schema migration and validation before import |
| Web local persistence | `src/App.tsx` uses `window.localStorage` | Implemented but limited | Structured durable Web persistence | Migrate to IndexedDB-backed repository; retain one-time legacy importer |
| Android local persistence | No committed Room/DAO/Entity/DataStore implementation found | Absent | Room for relational app data; DataStore for preferences | Create native persistence layer only after schema and migration design approval |
| Authentication/account lifecycle | No auth client or account feature found in audited tree | Absent | Core account capability | Provider decision, identity lifecycle, recovery, deletion and authorization must be approved before coding |
| Cloud backend/data API | No backend client, server schema/migrations or service integration found | Absent | Core cloud data capability | Select provider and define server contract, access control, privacy and operational ownership |
| Cloud synchronization | No sync engine/outbox implementation found | Absent | Reliable multi-device sync | Design outbox, idempotency, revisions, retries, tombstones and conflict policy first |
| Prayer-time calculation | `src/hooks/usePrayerTracker.ts`, prayer services and `adhan` usage | Web implementation present | Consistent calculation semantics and native scheduling | Separate calculation/domain logic from browser APIs; validate Kemenag parameters and timezone cases |
| Prayer notifications | `src/services/prayerNotificationService.ts`, `src/sw.ts`, `usePrayerTracker.ts` | Web/PWA plus generated Capacitor bridge workflow | Native Android notification/alarm implementation and Web notification path | Replace Capacitor-specific bridge with Android native scheduler/receiver; keep Web adapter separately |
| GPS/region selection | `usePrayerTracker.ts`, region data and browser/Capacitor geolocation access | Partial/platform-coupled | Explicit permission flow and region fallback on each platform | Define platform-neutral location result; implement Android permission/location adapter and Web geolocation adapter |
| APK update mechanism | `src/hooks/useApkUpdater.ts`, `src/services/apkUpdateService.ts`, generated Java bridge in workflow | Capacitor-specific implementation | Native Android release/update policy | Reassess native distribution/update strategy; do not port WebView bridge as the native app architecture |
| Offline application shell | PWA/service-worker files and Vite PWA config | Web-specific implementation | Web offline shell plus Android native assets/database | Retain Web PWA behavior; Android uses native app packaging and local database |
| Religious content source metadata | `shared/domain/models.ts`, `shared/schemas/content.schema.json`, `src/data/*` | Partial; reviewer/reviewedAt null in inspected datasets | Source/edition, validation, reviewer and lifecycle traceability | Create content editorial workflow; never equate code flag `verified` with independent approval |
| Content publication lifecycle | Content schema supports draft/review_required/approved/published/superseded | Schema exists; workflow evidence incomplete | Only approved/reviewed content is publishable | Enforce publication gate in content pipeline and runtime validation |
| Accessibility and responsive behavior | Web UI components and styles | Web implementation requires test evidence | Platform-specific accessibility acceptance | Create separate Web and Android accessibility test matrix |

## 4. Platform migration boundary

### 4.1 Shared product/domain contract

The following concepts should remain semantically consistent across clients:

- Officer role keys and eligibility rules.
- Schedule lifecycle and assignment semantics.
- Rotation queue state transitions.
- Activity-history snapshots.
- Content record metadata and lifecycle.
- Reading position and bookmark identity.
- Backup archive version and import validation.
- Prayer calculation inputs/results where platform-independent.

The TypeScript file `shared/domain/models.ts` is useful as a reference contract, but it is not a compiled shared runtime between TypeScript and Kotlin. Kotlin models and validators must be implemented and tested against the same versioned JSON contract. Avoid pretending that a TypeScript interface automatically guarantees Kotlin parity.

### 4.2 Web platform target

Proposed boundaries:

- **Presentation:** React components and route/view state.
- **Application:** use cases for roster, schedules, assignments, reading progress, bookmarks and account workflows.
- **Domain:** platform-independent rules and typed domain concepts.
- **Data:** repository interfaces with IndexedDB implementation.
- **Platform adapters:** service worker, browser notifications, geolocation, file import/export and Web deployment.

The current `localStorage` values must be treated as legacy input, not the future repository interface.

### 4.3 Android platform target

Proposed boundaries:

- **UI:** Kotlin + Jetpack Compose + Material 3.
- **Domain:** Kotlin models, validation and use cases.
- **Data:** repository interfaces, Room DAOs/entities, DataStore preferences and remote data source.
- **Platform:** WorkManager for deferrable work; AlarmManager only where exact user-visible timing is justified and permitted; NotificationManager/channels; Android location/permission APIs; native backup/import/export.
- **Build:** committed Gradle project, version catalog, Kotlin/Compose plugin versions, SDK policy, signing configuration and CI build.

The Android application must not depend on a generated Capacitor project or WebView to deliver its core screens and business logic.

### 4.4 Backend boundary (Supabase POC candidate; production provider undecided)

Keep provider-neutral domain/application contracts while using Supabase as the documented POC reference. Define contracts for:

- Identity and account profile.
- User-owned/private workspace and optional community workspace authorization.
- Schedule/roster/reading-state synchronization.
- Content catalogue and version delivery.
- Device registration only if required by notification/sync design.
- Audit fields, soft deletion/tombstones and server revisions.
- Account export/deletion and data-retention policy.

Do not create production tables, policies, credentials or cloud resources during this design stage.

## 5. Data ownership and migration principles

### 5.1 Data classification proposal

| Data | Proposed ownership | Local persistence | Cloud behavior |
|---|---|---|---|
| App theme, language, display and reading preferences | Account preference with device override where needed | DataStore / IndexedDB | Sync only fields explicitly classified as account-level |
| Officer roster | Workspace-owned | Room / IndexedDB cache | Sync to authorized workspace |
| Schedules and assignments | Workspace-owned | Room / IndexedDB cache | Sync with server revision and conflict policy |
| Rotation queue | Workspace-owned operational state | Room / IndexedDB cache | Serialize mutations; idempotent updates required |
| Activity history | Workspace-owned audit record | Room / IndexedDB cache | Append-oriented; correction/cancellation represented explicitly |
| Reading progress and bookmarks | User-owned | Room / IndexedDB | Sync for signed-in user; guest migration policy required |
| Approved religious content | Publisher/system-owned | Bundled/cache | Read-only versioned distribution to clients |
| Prayer location/reminder configuration | Primarily device-specific, optional account backup | DataStore / IndexedDB | Sync only if Owner explicitly approves cross-device behavior |
| Notification permission and OS alarm state | Device/OS-owned | Platform APIs | Never assume permission/alarm state can be restored by cloud sync |

This is a proposed classification for Owner review, not a final authorization to sync every listed field.

### 5.2 Legacy Web localStorage migration

The current `src/App.tsx` declares these keys:

- `nashira_read_notifications_v1`
- `nashira_cleared_notifications_v1`
- `nashira_officers_v1`
- `nashira_schedules_v1`
- `nashira_activity_history_v1`
- `nashira_rotation_queues_v1`
- `nashira_bookmarks_v1`
- `nashira_onboarding_completed_v1`
- `nashira_reading_prefs_v1`
- `nashira_notif_prompted_v1`
- `nashira_reading_indices_v1`
- `nashira_last_reading_v1`

Separate service-specific keys also exist, including APK-update cache/dismissal state. The list above is the exact set of application storage constants declared in the inspected `src/App.tsx`; before implementing migration, inspect all repository call sites and service modules for additional keys outside this file.

Migration requirements:

1. Produce an exhaustive inventory of actual key constants and call sites before implementation.
2. Read legacy values without deleting them.
3. Parse JSON defensively and validate against explicit versioned schemas.
4. Import into IndexedDB in one transaction or a resumable migration journal.
5. Record migration version and per-key outcome.
6. Preserve source values until successful verification and user recovery window policy are approved.
7. Define behavior for malformed JSON, partial import, duplicate IDs, missing references and unsupported schema versions.
8. Do not import ephemeral notification permission, active alarms or APK cache as ordinary user data.
9. Do not automatically upload legacy local data until account ownership and consent behavior are approved.

The key list above is verified against the storage constant declarations in `src/App.tsx`. It is not yet a complete repository-wide inventory because other hooks and services may maintain additional independent keys.

## 6. Synchronization design requirements (provider-neutral)

The v2.0 target requires a documented protocol before implementation:

- **Outbox:** persist local mutations before attempting network delivery.
- **Operation identity:** globally unique operation ID with idempotent server processing.
- **Aggregate revision:** server revision or equivalent optimistic concurrency token.
- **Retry:** bounded exponential backoff with jitter; distinguish retryable from permanent errors.
- **Tombstones:** represent deletions explicitly so offline clients do not resurrect deleted data.
- **Conflict policy:** field/entity-specific rules; do not apply last-write-wins indiscriminately to schedules, rotation queues or history.
- **Ordering:** define ordering for dependent operations and rotation transitions.
- **Account switch:** prevent one account's pending outbox from being uploaded under another account.
- **Recovery:** define re-authentication, device restore, export and server reconciliation behavior.
- **Observability:** correlation IDs and non-sensitive sync diagnostics; never log religious/private user content unnecessarily.

No conflict policy is considered approved until the Owner reviews concrete examples and expected outcomes.

## 7. Android native migration map

| Existing Web/Capacitor concern | Android Native destination | Migration note |
|---|---|---|
| React routes/screens | Compose navigation and screen composables | Rebuild presentation natively; preserve behavior and design tokens |
| React component state | ViewModel + StateFlow | State ownership and lifecycle must be explicit |
| `localStorage` app entities | Room | Versioned schema and migration tests required |
| `localStorage` preferences | DataStore | Separate device-only vs account-level preferences |
| Browser service worker | No direct equivalent for app shell | Native APK contains resources; use WorkManager for deferrable background work |
| Web Notifications API | NotificationManager + NotificationChannel | Permission and channel behavior differ by Android version |
| Capacitor local notifications / generated receiver | AlarmManager/WorkManager + BroadcastReceiver | Exact alarms require policy/permission review; do not schedule blindly |
| Browser geolocation / Capacitor plugin | Fused Location Provider or approved Android location API | Runtime permission, approximate location and manual fallback |
| Capacitor updater JavaScript bridge | Native distribution/update policy | Must not carry forward unsafe assumptions from WebView updater |
| Vite build and generated Android folder | Gradle Kotlin/Compose build | Native project must be committed and independently buildable |

## 8. Proposed acceptance gates

### Web
- Existing localStorage data imports without loss into IndexedDB.
- IndexedDB schema upgrades are tested from each supported legacy version.
- Offline create/update/read behavior is tested.
- Browser permission denial and storage quota/error states are handled.
- Web build and automated tests pass independently of Android tooling.

### Android
- Committed Gradle project builds without generating a Capacitor project.
- Core screens are Compose-native.
- Room migration tests cover every schema version.
- DataStore preference persistence is tested.
- Notification scheduling, reboot behavior, Doze, permission denial and timezone/day rollover are tested on supported API levels.
- Android app remains usable without network for explicitly approved offline capabilities.

### Cross-platform and cloud
- Shared contract fixtures pass in TypeScript and Kotlin.
- Import/export round-trip preserves supported fields.
- Sync tests cover duplicate delivery, out-of-order operations, retries, account switching, tombstones and concurrent edits.
- Authorization tests prove private/workspace isolation.
- Account deletion/export and retention behavior are verified before production release.

## 9. Owner decisions and remaining open items

### 9.1 Confirmed: Hybrid workspace model

**Owner decision: APPROVED.** On 2026-12-03, the Owner explicitly confirmed the Hybrid model:

- Every account has a private personal workspace.
- A user may join one or more community/RT workspaces when invited or granted access.
- Personal data and community/workspace data must have explicit ownership and authorization boundaries.
- A workspace membership does not automatically grant access to a user's private personal data.
- Workspace roles and permissions must be modeled separately from global account identity.

The exact role matrix, workspace creation policy, invitations, member removal, ownership transfer and community deletion behavior remain to be specified in the authorization ADR. These operational details are not implied as approved by the high-level Hybrid decision.

### 9.2 Remaining Owner decisions

1. Production backend provider selection remains open; Supabase is approved for a non-production POC only.
2. Guest-to-account migration and account data ownership details.
3. Exact workspace roles, invitations, member removal, ownership transfer and deletion behavior.
4. Conflict examples for schedule edits, rotation advancement, history and bookmarks.
5. Whether prayer settings/reminders sync across devices or remain device-specific.
6. Minimum supported Android version and exact target/compile SDK policy; API 37 is intended target baseline but toolchain compatibility must be verified when implementation is authorized.
7. Web IndexedDB library/adapter strategy after dependency and maintenance review.
8. Content editorial roles, authoritative editions, licensing and release gate.

## 10. Phase 02B.1 / 02B.2 disposition

- [x] Inspected current Web app and key domain models.
- [x] Inspected Android APK workflow and identified generated Capacitor/WebView architecture.
- [x] Identified current localStorage persistence and absence of committed Room/DataStore/backend/sync implementation.
- [x] Recorded legacy documentation conflicts and proposed traceable supersession.
- [x] Drafted source-to-PRD traceability matrix.
- [x] Drafted platform migration boundary and Android native migration map.
- [x] Drafted legacy localStorage migration requirements.
- [x] Owner confirmed Hybrid personal + community workspace model on 2026-12-03.
- [ ] Owner review and approval of the remaining blueprint decisions.
- [ ] Complete detailed key-by-key localStorage inventory before implementation.
- [ ] Finalize provider-neutral data and synchronization ADRs.
- [ ] Reconcile PRD v2.0, Architecture v2.0, ADR register and Roadmap v2.0.
- [ ] Owner explicitly authorizes implementation phase.

**Current disposition:** Phase 02A remains COMPLETE. Phase 02B.1 and 02B.2 have draft audit/design deliverables ready for Owner review. No app implementation, backend provisioning, production migration or merge to `main` has been performed.


## 11. Phase 02B.3 Owner decisions — 2026-12-03

The Owner approved the following design decisions, recorded in `docs/adr/ADR-02B-002-identity-auth-community-approval.md`:

| Decision area | Approved design baseline | Boundary |
|---|---|---|
| Backend | Supabase for non-production POC only | No production provider selection or provisioning |
| Authentication | Email/password plus Google Sign-In | Identity linking, MFA, session policy and recovery details remain open |
| Community workspace creation | User submits request; authorized administrator approves or rejects | Initial approver bootstrap, role matrix and request lifecycle details remain open |

### 11.1 Identity and authorization design implications

- Global authentication establishes account identity only; it does not automatically grant Community Workspace access.
- Personal workspace creation remains an account invariant from ADR-02B-001.
- Community workspace request status must not be treated as membership.
- Pending requests confer no access to community data.
- Approval must be attributable to an authorized administrator and leave an auditable decision record.
- Workspace membership, role authorization and row-level data isolation must be evaluated independently from sign-in method.
- Email/password and Google Sign-In must resolve to one account only through explicitly designed, secure account-linking rules; no silent account merge is permitted.

### 11.2 Remaining design questions

1. Who is authorized to approve the first Community Workspace request, and how is that authority established?
2. Which roles may approve requests or appoint other administrators?
3. Does approval immediately create an active workspace, or does it create a setup/pending-owner state?
4. What are request expiry, duplicate, rejection reason, resubmission and appeal rules?
5. What are the account-linking, MFA, session expiry/revocation and recovery policies?
6. What exact role/permission matrix applies to Owner, administrator, moderator and member?

These questions remain design work and do not block recording the high-level decisions. They must be resolved before implementation.

### 11.3 Phase 02B.3 disposition and authorization boundary

- [x] Owner selected Supabase for non-production POC only.
- [x] Owner selected email/password plus Google Sign-In.
- [x] Owner selected request-and-admin-approval policy for Community Workspace creation.
- [x] Decision recorded in ADR-02B-002.
- [ ] Complete detailed identity lifecycle and account-linking design.
- [ ] Complete workspace request lifecycle and administrator bootstrap design.
- [ ] Complete role/permission matrix and RLS policy design.
- [ ] Complete provider-specific POC validation plan and acceptance criteria.
- [ ] Obtain separate Owner approval before any provisioning or implementation.

**Explicit restriction:** No Supabase project, database, schema, migration, OAuth client, API key, credential, billing plan, authentication integration or application implementation may be created under the current approval. No merge to `main` is authorized.

# NASHIRA v2.0 — Master Builder

**Status:** CONSOLIDATION DRAFT — OWNER REVIEW REQUIRED  
**Supersedes as current planning authority:** selected legacy assumptions in `docs/MASTER_BUILD.md`, `docs/PRODUCT_CONCEPT.md`, `docs/ARCHITECTURE.md`, `docs/ROADMAP.md`  
**Does not delete or rewrite:** any historical source document  
**Owner:** itsmefsw  
**Repository:** `itsmeferry/nashira.tahlil`  
**Baseline date:** 2026-12-03

> This document consolidates the latest explicit product, platform, governance and UX decisions available at the time of preparation. It is a documentation baseline for Owner review. It does not authorize implementation, provisioning, deployment or merging to main.

## 1. Product identity and vision

- Product name: NASHIRA.
- Tagline: **Your Tahlil Companion**.
- Positioning: Islamic companion for reading, worship support, personal tools and community coordination.
- Owner: itsmefsw.
- Application ID: `id.nashira.tahlil.fsw`.
- Repository: `itsmeferry/nashira.tahlil`.
- Design authority: NASHIRA Design System (OPEN-001 Option C); WargaKITA-17 is supplementary visual reference only.

The product is broader than a tahlil reader. The Core release includes account identity and cloud synchronization alongside reading experiences, worship support, personal account capabilities and optional community workspace coordination. Local-first behavior remains a resilience and usability requirement; it does not mean the product is limited to a single device or has no account/cloud capability. Deferred ideas must be clearly marked Coming Soon rather than represented as delivered features.

## 2. Product principles

1. Trustworthy religious content: sourced, versioned, human-reviewed and auditable.
2. Privacy by default: personal data remains private; community data is workspace-owned.
3. Least privilege: identity does not imply membership or permission.
4. Local resilience: local interaction and cached data remain useful during connectivity loss.
5. Cross-platform consistency: domain contracts and validation semantics align across Android and Web.
6. Native quality: Android is native Kotlin/Compose; Web remains a separate React/TypeScript client.
7. Transparent state: no false success, sync, availability, content verification or completion claims.
8. Owner-controlled governance: decisions and phase transitions require explicit approval.
9. Reversible documentation changes: preserve source history and superseded assumptions.
10. No implementation by implication: design approval and documentation authorization are not implementation approval.

## 3. Platform architecture target

### Android
- Kotlin.
- Jetpack Compose.
- Material 3.
- Android baseline API 37 / Android 17 subject to toolchain compatibility and behavior-change QA.
- Room for structured local data.
- DataStore for preferences.
- Native lifecycle, permissions, navigation and platform services.

### Web
- React + TypeScript.
- Independent Web application and deployment boundary.
- IndexedDB target for structured local persistence.
- PWA/offline capabilities where appropriate.
- Browser-specific behavior isolated behind Web adapters.

### Shared contract
- Shared domain vocabulary and identifiers.
- Shared schemas and validation rules.
- Shared API envelope and error registry.
- Shared event and schema versioning.
- TypeScript/Kotlin parity for field names, nullability and validation.
- Contract tests before platform integration.

No committed Kotlin/Compose Android application was present in the audited Phase 02B repository tree. The existing React application and generated Capacitor WebView APK workflow must not be described as a native Android implementation.

## 4. Account, workspace and authorization model

### Hybrid workspace
- Every authenticated account has one private Personal Workspace.
- An account may join multiple Community/RT Workspaces.
- Personal data is private by default.
- Community operational data belongs to the Community Workspace.
- Community membership does not expose personal workspace data.
- Account identity is global; workspace roles are scoped.

### Workspace request authority
- A user submits a Community Workspace request.
- Platform Super Admin approves or rejects.
- Platform Admin manually assigns the initial Owner.
- Requester does not automatically become Owner.
- Approval alone does not grant workspace access.
- Workspace becomes accessible only after initial Owner assignment and activation.
- Platform Admin assignment does not create implicit access to workspace content.
- Platform staff have no blanket access to community content.

### Roles
Community Owner, Admin, Moderator, Member and Read-only are the current role vocabulary in design work. The detailed permission matrix and lifecycle edge cases remain proposals unless explicitly approved in the Owner Decision Register.

## 5. Identity and backend provider boundary

- Authentication design: email/password plus Google Sign-In.
- Supabase: non-production POC candidate only.
- Production backend provider: undecided.
- No Supabase project, production database, schema, OAuth client, API key, billing plan or cloud resource is authorized by the recorded design decision.
- Authentication establishes identity, not community membership.
- Identity linking, session policy, recovery, MFA and account deletion safeguards require detailed design.

## 6. Data and synchronization baseline

Owner-approved design principles:
- Local-first interaction.
- Android Room + DataStore.
- Web IndexedDB.
- Transactional Outbox.
- Idempotency and revision checks.
- Manual conflict resolution for schedules, assignments and rotations.
- Tombstone deletion.
- Server-authoritative authorization.

Additional approved API/contract baseline:
- Shared domain contract as source of truth.
- REST API with standard request/response envelope.
- Central error code registry.
- ETag/If-Match revision concurrency.
- Domain events via Transactional Outbox.
- TypeScript/Kotlin parity.
- API prefix `/api/v1/`; schema/event versions separate.
- Contract tests before platform integration.

Exact physical database schema, role/permission granularity, retention periods and production provider are not approved by these principles alone.

## 7. Religious content governance

Four content families:
- Pembawa Acara (MC).
- Yasin.
- Tahlil.
- Doa.

Every published content record must have traceable source, edition/reference where applicable, content version, validation status, human reviewer and review date. Arabic, harakat, Latin transliteration, translation and sequence require appropriate validation. Unreviewed content must not be labelled Verified or Published. Local customary sections must be distinguished from Quranic text and established prayers.

## 8. UX/UI approved baseline

The complete UX specifications are linked from [Master Index](MASTER_INDEX.md#current-ux-specifications). Summary:

- UX-01: five destinations — Beranda, Bacaan, Ibadah, Komunitas, Akun.
- UX-02: Material 3, NASHIRA design system, Nashira Green, Roboto + Noto Naskh Arabic, Light/Dark, 4dp grid, responsive/adaptive layouts.
- UX-03: three onboarding slides, preference setup, authentication and Personal Workspace.
- UX-04: balanced home dashboard for reading, ibadah and community.
- UX-05: Arabic + Latin + translation default, inline audio.
- UX-06: Mode Panduan and Mode Petugas, four official roles, progress per reading and overall.
- UX-07: contextual location permission; manual fallback; extra worship tools marked Coming Soon.
- UX-08: selector at Community page top; member status tabs; calendar + list; manual assignments; assisted rotation; invitations by Owner/Admin.
- UX-09: profile, account security, reading preferences, bookmarks/history, sync, theme/language, notification preferences, privacy/data and help.
- UX-10: category-filtered notification center; category policy retention; push opt-in; open-to-read; critical security notices separate.
- UX-11: global loading, empty, offline, error, access-denied, conflict and success states.

UX baseline approval does not mean visual audit or implementation is complete.

## 9. Feature scope and deferred capabilities

Core product design includes account identity, personal workspace, reading, worship support, and optional community workspace. Prayer schedule/reminders are part of the approved product direction, with location permission requested only when the feature is opened and manual location fallback.

Coming Soon / deferred:
- Tasbih.
- Qiblat.
- Kalender Islam.
- Advanced security/compliance workflows and monitoring.
- Other concepts without explicit Core approval.

Do not invent delivery dates or represent Coming Soon concepts as implemented.

## 10. Phase governance

- Phase 02A — Repository & Build Governance: COMPLETE, Owner-approved 2026-12-03.
- Phase 02B — Technical Foundation Audit: ongoing, documentation/design/audit only.
- UX-01–UX-11: approved baseline; final visual consistency audit remains pending.
- Application implementation, provisioning, production migration, deployment changes and merge to main are not authorized by this documentation-only work.

A phase is not complete merely because its individual decisions are approved. Completion requires deliverables, evidence, acceptance criteria, audit and explicit Owner sign-off.

## 11. Legacy-document reconciliation

The original `docs/MASTER_BUILD.md`, `docs/PRODUCT_CONCEPT.md`, `docs/DECISIONS.md`, `docs/ARCHITECTURE.md`, `docs/ROADMAP.md`, `docs/UI_UX_GUIDELINES.md` and `docs/PHASE_01_CHECKLIST.md` remain preserved. Several contain earlier product/platform assumptions. Their historical context must remain intact; current normative statements are consolidated here and in the relevant approved UX/ADR/phase records. Historical notices and cross-links have now been added to the principal legacy product, architecture, decision, roadmap, UX and checklist documents on the documentation consolidation branch. The initial reconciliation audit is recorded in [Phase 02B Documentation Reconciliation Audit](../PHASE_02B_DOCUMENTATION_RECONCILIATION_AUDIT.md). A full line-by-line semantic review of every legacy paragraph remains open; this initial pass does not claim that all legacy content has been exhaustively reconciled.

## 12. Related records

- [Master Index](MASTER_INDEX.md)
- [AI Handover](AI_HANDOVER.md)
- [Owner Decision Register](../GOVERNANCE/OWNER_DECISION_REGISTER.md)
- [Documentation Policy](../GOVERNANCE/DOCUMENTATION_POLICY.md)
- [Phase 02A governance](../PHASE_02A_REPOSITORY_GOVERNANCE.md)
- [Phase 02B audit](../PHASE_02B_TECHNICAL_FOUNDATION_AUDIT.md)
- [ADR-02B-001](../adr/ADR-02B-001-hybrid-workspace-model.md)
- [ADR-02B-002](../adr/ADR-02B-002-identity-auth-community-approval.md)
- [Phase 02B contract specifications](../phase-02b/contracts/API_CONTRACT.md)
- [Synchronization Protocol](../phase-02b/contracts/SYNC_PROTOCOL.md)
- [Data Ownership Classification](../phase-02b/contracts/DATA_OWNERSHIP_CLASSIFICATION.md)
- [Documentation Reconciliation Audit](../PHASE_02B_DOCUMENTATION_RECONCILIATION_AUDIT.md)

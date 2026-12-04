# NASHIRA — Owner Decision Register

**Status:** CONSOLIDATION BASELINE — OWNER REVIEW REQUIRED  
**Owner:** itsmefsw  
**Prepared from:** explicit decisions available through 2026-12-03  
**Rule:** approval is limited to the exact scope recorded below; it is not blanket implementation authorization.

## Product, platform and governance

| ID | Decision | Status | Scope / notes |
|---|---|---|---|
| NASHIRA-PLAT-001 | Android official platform: Kotlin + Jetpack Compose + Material 3 | APPROVED | Native Android target; no native project implementation authorized by this decision alone |
| NASHIRA-PLAT-002 | Web is a separate React + TypeScript platform | APPROVED | Not an Android WebView substitute |
| NASHIRA-PLAT-003 | Android baseline API 37 / Android 17, subject to toolchain and behavior verification | APPROVED | Verify at implementation time |
| NASHIRA-DES-001 | NASHIRA Design System is primary; WargaKITA-17 supplementary only (OPEN-001 Option C) | APPROVED | Owner retains final design authority |
| NASHIRA-REPO-001 | Phase 02A Repository & Build Governance | APPROVED / COMPLETE | Explicit Owner approval 2026-12-03 |
| NASHIRA-EXEC-001 | Phase 02B is documentation/audit/design only until separate approval | APPROVED | No implementation, provisioning or production migration |

## Phase 02B — workspace, identity and data

| ID | Decision | Status | Scope / notes |
|---|---|---|---|
| NASHIRA-02B-001 | Hybrid workspace model: private Personal Workspace plus optional multiple Community Workspaces | APPROVED | High-level model; ADR-02B-001 |
| NASHIRA-02B-002 | Supabase non-production POC candidate only | APPROVED | Production provider remains undecided |
| NASHIRA-02B-003 | Email/password plus Google Sign-In | APPROVED | Authentication design baseline |
| NASHIRA-02B-004 | Community Workspace creation by user request with authorized administrator approval/rejection | APPROVED | ADR-02B-002 |
| NASHIRA-02B-005 | Platform Super Admin approves/rejects Workspace requests | APPROVED | Platform authority |
| NASHIRA-02B-006 | Platform Admin manually assigns initial Workspace Owner | APPROVED | Requester does not automatically become Owner |
| NASHIRA-02B-007 | Approval alone does not grant Workspace access; Owner assignment and activation required | APPROVED | Explicit lifecycle boundary |
| NASHIRA-02B-008 | Platform Admin assignment does not grant implicit access to community content | APPROVED | Least privilege |
| NASHIRA-02B-009 | Advanced security/compliance features deferred as Coming Soon; baseline auth/authz, isolation, secret safety and secure sessions remain Core | APPROVED | Advanced threat/monitoring/compliance workflows deferred |
| NASHIRA-02B-010 | Local-first interaction | APPROVED | E1 |
| NASHIRA-02B-011 | Android Room + DataStore; Web IndexedDB target | APPROVED | E2 |
| NASHIRA-02B-012 | Transactional Outbox | APPROVED | E3 |
| NASHIRA-02B-013 | Idempotency and revision checks | APPROVED | E4 |
| NASHIRA-02B-014 | Manual conflict resolution for schedules, assignments and rotation | APPROVED | E5 |
| NASHIRA-02B-015 | Tombstone deletion | APPROVED | E6 |
| NASHIRA-02B-016 | Server-authoritative authorization | APPROVED | E7 |
| NASHIRA-02B-017 | Shared domain contract for Android and Web | APPROVED | F1 |
| NASHIRA-02B-018 | REST API with standard request/response envelope | APPROVED | F2 |
| NASHIRA-02B-019 | Central error code registry | APPROVED | F3 |
| NASHIRA-02B-020 | Revision concurrency with ETag/If-Match | APPROVED | F4 |
| NASHIRA-02B-021 | Domain events through Transactional Outbox | APPROVED | F5 |
| NASHIRA-02B-022 | TypeScript/Kotlin field, nullability and validation parity | APPROVED | F6 |
| NASHIRA-02B-023 | API prefix /api/v1/; schema/event versions separate | APPROVED | F7 |
| NASHIRA-02B-024 | Contract tests required before platform integration | APPROVED | F8 |
| NASHIRA-02B-025 | Candidate initial Community Owner must explicitly accept the nomination before the Owner assignment becomes effective and the Workspace can proceed to activation | APPROVED | Phase 02B.4-C1, Option A; refusal returns the request to Owner reassignment; expiry duration remains undecided |
| NASHIRA-02B-026 | Community Owner, Community Admin and Moderator may invite members | APPROVED | Phase 02B.4-C2, Option B; invitation expiry and other lifecycle controls remain separate decisions |
| NASHIRA-02B-027 | Standard Community Workspace invitations expire after 7 calendar days if not accepted | APPROVED | Phase 02B.4-C3, Option A; applies to member invitations, not initial Owner nomination acceptance under C1 |
| NASHIRA-02B-028 | Normal Community Owner transfer requires explicit consent from both the current Owner and the nominated successor | APPROVED | Phase 02B.4-C4, Option A; transfer is cancelled if either party declines; emergency recovery is handled separately under C5 |
| NASHIRA-02B-029 | Inactive or inaccessible Community Owner recovery requires review by Platform Super Admin; no automatic takeover | APPROVED | Phase 02B.4-C5, Option A; report and evidence review, reasoned decision and audit trail required; does not grant blanket content access |\n| NASHIRA-02B-030 | Community Owner may request Workspace closure with an additional explicit confirmation; closure is distinct from permanent deletion | APPROVED | Phase 02B.4-C6, Option A; closure enters Closure Pending and remains subject to responsibility and data-governance checks |

## UX Owner decisions

| ID | Approved baseline |
|---|---|
| NASHIRA-UX-01 | Five primary destinations: Beranda, Bacaan, Ibadah, Komunitas, Akun; Community is nav, Home is dashboard |
| NASHIRA-UX-02 | Material 3/NASHIRA design system; Nashira Green; Roboto + Noto Naskh Arabic; Light/Dark; 4dp spacing; independent reading typography; adaptive layouts; shared visual language with native behavior |
| NASHIRA-UX-03 | Three onboarding slides; onboarding may be skipped; preference setup then authentication then Personal Workspace; no location/notification permission prompt during onboarding |
| NASHIRA-UX-04 | Balanced dashboard for reading, ibadah and community |
| NASHIRA-UX-05 | Arabic + Latin + translation default; inline audio; no persistent global mini-player |
| NASHIRA-UX-06 | Mode Panduan and Mode Petugas; four official roles; per-reading and overall progress |
| NASHIRA-UX-07 | Location permission requested only when Prayer Schedule is opened; manual location fallback; Tasbih, Qiblat and Kalender Islam Coming Soon |
| NASHIRA-UX-08 | Workspace selector at top of Community page; member tabs by status; calendar + list; manual assignment with recommendations; assisted rotation confirmed by Admin; invitations permitted for Owner, Admin and Moderator (C2) |
| NASHIRA-UX-09 | Editable profile; System Default theme plus Light/Dark; Indonesian default with extensible languages; detailed sync status; category-based notification preferences; export and account deletion request with Owner responsibility check |
| NASHIRA-UX-10 | Category-filtered Notification Center; retention by category policy; push opt-in; opening detail marks read; critical security notices separately handled |
| NASHIRA-UX-11 | Offline uses available local data with explicit status; inline error + contextual retry; manual conflict resolution; snackbar for simple success and dialog for consequential actions |

## Proposals not approved

These remain proposals and must not be represented as Owner-approved:
- UX-08 lifecycle detail C7: archive/delete/retention policy. C1 candidate initial Owner acceptance, C2 invitation authority (Owner, Admin and Moderator), C3 seven-calendar-day member invitation expiry, C4 dual-consent normal Owner transfer, C5 Platform Super Admin-reviewed inactive Owner recovery, and C6 Owner-requested closure with additional confirmation are Owner-approved.
- UX-08 detailed role/permission matrix beyond the explicitly approved platform authority and initial Owner assignment rules.
- UX-09 detailed field-level profile visibility and exact retention periods.
- Phase 02B.4-D proposed data ownership/privacy/retention/deletion choices D1–D7.
- Exact physical schema, table names, role keys and permission granularity in data architecture draft.
- Production backend provider and production hosting/region/plan.
- Final content source/reviewer and final local tahlil sequence.
- Advanced security/compliance implementation.

## Implementation boundary

The Owner's documentation-only GitHub authorization permits Markdown/documentation inventory, consolidation, validation, branch commits/pushes and preparation of a PR. It does not authorize application source changes, implementation, backend/cloud provisioning, schema deployment, OAuth configuration, production migration, deployment changes or merging to `main`.

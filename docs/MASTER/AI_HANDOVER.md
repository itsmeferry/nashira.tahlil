# NASHIRA — AI / Project Handover

**Status:** CONSOLIDATION DRAFT — OWNER REVIEW REQUIRED  
**Last contextual baseline:** 2026-12-03  
**Repository:** `itsmeferry/nashira.tahlil`  
**Current documentation branch:** `docs/master-knowledge-base-consolidation`

## Mandatory reading order

1. `docs/MASTER/MASTER_INDEX.md`
2. `docs/MASTER/MASTER_BUILDER.md`
3. `docs/GOVERNANCE/OWNER_DECISION_REGISTER.md`
4. `docs/GOVERNANCE/DOCUMENTATION_POLICY.md`
5. The active phase audit/design documents and relevant ADRs.
6. The relevant UX specification before discussing any UX screen.

## Product identity

- Product: NASHIRA — Your Tahlil Companion.
- Product direction: Islamic companion spanning reading, worship support, personal tools and community activity.
- Owner/design authority: itsmefsw.
- Repository: `itsmeferry/nashira.tahlil`.
- Android target: Kotlin + Jetpack Compose + Material 3.
- Web target: separate React + TypeScript application.
- NASHIRA Design System is authoritative. WargaKITA-17 is supplementary only (OPEN-001, Option C).

## Current approved architecture/product constraints

- Hybrid workspace: every authenticated account has a private Personal Workspace and may join multiple Community Workspaces.
- Personal data is private by default; community membership never grants blanket access to personal data.
- Account identity is global; workspace membership and roles are scoped.
- Supabase is a non-production POC candidate only; production provider is undecided.
- Authentication design: email/password + Google Sign-In.
- Community Workspace creation requires a user request and authorized platform approval.
- Platform Super Admin approves/rejects requests; Platform Admin manually assigns the initial Owner.
- Requester does not automatically become Owner. Approval alone does not grant workspace access; Owner assignment and activation are required.
- Platform staff do not receive implicit access to community content.
- Local-first interaction; Android Room + DataStore, Web IndexedDB target; transactional outbox; idempotency and revision checks; manual conflict resolution for schedules, assignments and rotations; tombstones; server-authoritative authorization.
- REST API `/api/v1/`, shared domain contract, error registry, ETag/If-Match revision control, domain events through Transactional Outbox, TypeScript/Kotlin parity and contract tests are approved design baselines.
- Religious content must have traceable sources, versioning and human review before publication.

## UX approval baseline

UX-01 through UX-11 are approved at baseline level:
- UX-01: five primary destinations — Beranda, Bacaan, Ibadah, Komunitas, Akun; Community Workspace is nav; Home is dashboard.
- UX-02: Material 3 + NASHIRA design system; Nashira Green primary; Roboto + Noto Naskh Arabic; Light/Dark; 4dp grid; independent Arabic reading controls; adaptive layouts; shared design language with native behavior.
- UX-03: three onboarding slides; preference setup; authentication; Personal Workspace; no location/notification permission prompt during onboarding.
- UX-04: balanced dashboard for reading, ibadah and community.
- UX-05: Arabic + Latin + translation by default; inline audio; no persistent global mini-player.
- UX-06: Mode Panduan and Mode Petugas; four roles; per-reading and overall progress.
- UX-07: request location permission only when opening Prayer Schedule; manual location fallback; Tasbih, Qiblat and Kalender Islam are Coming Soon.
- UX-08: workspace selector at top of Community page; member list with status tabs; calendar + event list; manual assignment with recommendations; assisted rotation confirmed by Admin; invitations by Owner/Admin.
- UX-09: editable profile; System Default theme with Light/Dark; Indonesian default with extensible languages; detailed sync status; category-based notifications; data export and account deletion request with Owner responsibility checks.
- UX-10: category-filtered notification center; retention per category policy; push opt-in; opening detail marks read; critical security notices treated separately.
- UX-11: cached local data with offline status; inline errors + contextual retry; manual conflict resolution; snackbar for simple success and dialogs for consequential actions.

## Current documentation work state

- Consolidation PR: [#1](https://github.com/itsmeferry/nashira.tahlil/pull/1), Draft, targeting `feature/phase-02b-technical-foundation-audit`; do not merge without separate Owner approval.
- Documentation branch: `docs/master-knowledge-base-consolidation`.
- Initial documentation reconciliation audit: recorded in `docs/PHASE_02B_DOCUMENTATION_RECONCILIATION_AUDIT.md`.
- Detailed Phase 02B API/domain contract and sync documents: `docs/phase-02b/contracts/`; all remain design drafts pending Owner review. The data ownership classification is a proposal; do not treat D1–D7 as approved.
- No application source, test, content, workflow, deployment or backend files are authorized to change under the current documentation-only scope.

## Phase status and execution boundary

- Phase 02A — Repository & Build Governance: COMPLETE, Owner approved 2026-12-03.
- Phase 02B — Technical Foundation Audit: ongoing; design/audit only; do not mark complete without evidence and Owner approval.
- UX-01–11: approved baseline; final visual consistency audit remains pending.
- Documentation consolidation: active on `docs/master-knowledge-base-consolidation`.

## Hard constraints — never infer permission

Unless a new explicit Owner authorization is given:
- Do not implement application features or change application source code.
- Do not create Android/Kotlin project files.
- Do not provision backend/cloud projects, databases, schemas, migrations, OAuth clients, credentials or billing.
- Do not modify deployment or CI workflow configuration.
- Do not merge into `main`.
- Do not delete or overwrite historical documents merely because they are stale.
- Do not mark a phase complete based only on a chat approval of a sub-decision.
- Do not claim tests, builds, audits, commits or pushes unless executed and verified.
- Never repeat, use or request a previously exposed personal access token. Use the authorized GitHub connection.

## Documentation work authorized

The Owner authorized documentation-only GitHub work:
- Read and inventory repository documentation.
- Add/update Markdown documentation on the dedicated documentation branch.
- Create Master Builder, index, decision/approval register, phase records, UX specifications and handover.
- Validate documentation and internal links.
- Commit/push documentation and prepare a PR for Owner review.

This authorization does not include source code, provisioning, deployment, or merging to `main`.

## Handover checklist for every new session

- Read this file and Master Index before proposing next work.
- Verify current branch and HEAD; never assume a prior branch state.
- Verify actual repository content before claiming a file exists.
- Compare current decisions with the Owner Decision Register.
- Check for superseded docs and contradictions.
- State the exact phase and status.
- Ask only the single most useful clarification when a decision is genuinely missing.
- Keep recommendations, Owner-approved decisions and implementation evidence separate.

# Phase 02B — Workspace Governance, Roles, Lifecycle, Privacy & Security Decisions

**Status:** MIXED — OWNER-APPROVED CONSTRAINTS + UNAPPROVED DESIGN PROPOSALS  
**Date:** 2026-12-03  
**Scope:** Phase 02B.4-A through 02B.4-G  
**Authorization:** Documentation/design only.

## 1. 02B.4-A — Workspace Approval Authority & Initial Owner

### Owner-approved decisions

- Platform Super Admin is the authority that approves or rejects Community Workspace creation requests.
- Platform Admin manually assigns the initial Community Owner.
- The requester does not automatically become the initial Owner.
- Approval alone does not grant workspace access; initial Owner assignment and activation are required.
- Platform Admin assignment does not grant implicit access to community content.
- Platform roles and community workspace roles remain separate.

### Lifecycle consequence

Request approval, initial Owner assignment and workspace activation are distinct steps. A pending or approved-but-not-activated request grants no membership and no content access.

## 2. 02B.4-B — Role and Permission Matrix

### Role vocabulary in design

Platform-level:
- Platform Super Admin.
- Platform Admin.

Workspace-level:
- Community Owner.
- Community Admin.
- Moderator.
- Member.
- Read-only.

Platform authority is not a workspace role. Platform personnel do not receive blanket access to private or community content merely by holding a platform role.

### Approved constraints

- Only active membership permits access to community workspace data, subject to permissions.
- Personal Workspace is private to its owner by default.
- Workspace role and platform role are separate.
- UI controls must reflect permission, but server-side authorization remains authoritative.

### Proposed, not fully approved

The detailed capability matrix for viewing/editing profile, members, officers, schedules, assignments, rotation, activity and settings remains a design proposal. The UX-08 UI matrix is illustrative until the detailed governance matrix receives explicit Owner approval.

## 3. 02B.4-C — Workspace Lifecycle & Membership Governance

### Proposed workspace request lifecycle

Draft → Pending → Under Review → Approved/Rejected → Cancelled/Expired (where applicable) → Owner Assignment Pending → Ready for Activation → Active.

No provisioning state is authorized. A workspace must not be represented as provisioned or active merely because a request is approved.

### Membership states proposed

Invited, Pending, Active, Suspended, Removed, Declined and Expired.

Invitation, membership activation and role assignment are separate state transitions.

### Owner decision C1 — APPROVED (Option A)

- Platform Admin nominates/designates a candidate initial Owner after the workspace request is approved.
- The candidate must explicitly accept the nomination before the initial Owner assignment becomes effective.
- The workspace cannot proceed to activation while the candidate's acceptance is pending.
- If the candidate declines, the request returns to the Owner reassignment step; Platform Admin may nominate another candidate.
- No automatic Owner assignment occurs through requester status or workspace-request approval.
- Invitation/acceptance expiry duration is not decided by C1 and remains open for C3 or a separate Owner decision.

### Owner decision C2 — APPROVED (Option B)

- Community Owner may invite members.
- Community Admin may invite members.
- Moderator may also invite members.
- Member and Read-only roles do not receive invitation authority from this decision.
- This approval concerns invitation authority only; it does not grant broader member-management, role-assignment or workspace-administration permissions.
- Invitation expiry, revocation, resend limits and other lifecycle controls remain separate decisions.

### Owner decision C3 — APPROVED (Option A)

- A standard Community Workspace member invitation is valid for 7 calendar days from issuance.
- If it is not accepted within that period, its status changes to `Expired`.
- An authorized inviter may issue a new invitation; this is a new invitation rather than an extension of the expired one.
- This rule applies to ordinary member invitations only. It does not set the acceptance deadline for an initial Owner nomination under C1.
- Revocation, resend throttling and notification behavior remain separate design details unless decided elsewhere.

### Owner decision C4 — APPROVED (Option A)

- A normal Community Owner transfer requires explicit consent from both the current Owner and the nominated successor.
- The current Owner initiates or authorizes the proposed transfer; the nominated successor must affirmatively accept.
- The transfer does not become effective until both consents are recorded.
- If either party declines, the proposed transfer is cancelled and the current Owner remains in role.
- This normal transfer rule does not define emergency recovery for an inactive or inaccessible Owner; that is a separate C5 decision.
- Platform personnel do not receive automatic content access or Owner privileges through this consent workflow.

### Owner decision C5 — APPROVED (Option A)

- Recovery for an inactive, inaccessible or apparently abandoned Community Owner account requires review by the Platform Super Admin.
- A report or recovery request must be reviewed before any Owner reassignment is authorized.
- The review must consider the reported circumstances and available evidence; no inactivity-only automatic takeover is permitted.
- The decision and rationale, including the resulting Owner recovery or reassignment action, must be recorded in an auditable history.
- This review authority does not grant the Platform Super Admin blanket access to private or community content. Access remains separately authorized and least-privilege.
- Detailed inactivity thresholds, evidence standards, notice periods, appeal path and emergency handling remain to be specified; this approval does not invent those rules.

### Owner decision C6 — APPROVED (Option A)\n\n- The Community Owner may submit a request to close the Community Workspace.\n- The closure request requires an additional explicit confirmation to reduce accidental or unauthorized closure.\n- After confirmation, the Workspace enters `Closure Pending`; the request is not treated as completed closure merely because it was submitted.\n- Closure handling must account for outstanding Owner responsibilities and applicable data-governance requirements.\n- Closure is a lifecycle state/action distinct from archiving, retention, and permanent deletion. C6 does not authorize immediate purge or define retention periods.\n- Detailed confirmation UX, pending-state duration, cancellation window and handling of unresolved responsibilities remain to be specified.\n\n### Remaining Owner decision C7 — NOT APPROVED

| ID | Proposal | Status |
|---|---|---|
| C1 | Candidate initial Owner must explicitly accept nomination before assignment becomes effective and Workspace activation can proceed | APPROVED — Option A |
| C2 | Owner, Admin and Moderator may invite members | APPROVED — Option B |
| C3 | Standard member invitation expires after 7 calendar days if not accepted | APPROVED — Option A |
| C4 | Normal Owner transfer requires explicit consent from current Owner and nominated successor | APPROVED — Option A |
| C5 | Inactive or inaccessible Owner recovery requires Platform Super Admin review; no automatic takeover | APPROVED — Option A |\n| C6 | Owner may request Workspace closure with additional confirmation; closure is distinct from permanent deletion | APPROVED — Option A |
| C3 | Invitation expiry after 7 days | PROPOSED |
| C4 | Normal Owner transfer requires consent of current Owner and candidate | PROPOSED |
| C5 | Inactive Owner recovery through Platform Super Admin review; no automatic takeover | PROPOSED |
| C6 | Owner may request workspace closure with additional confirmation | PROPOSED |
| C7 | Archive and delete are separate; deletion follows retention policy | PROPOSED |

The UX-08 decision that Owner/Admin can invite is approved as a UX baseline. The broader lifecycle policy, expiry, consent, recovery and closure details in this table remain unapproved.

## 4. 02B.4-D — Data Ownership, Privacy, Retention & Deletion

### Design concepts

- Account-owned: account profile and personal preferences, bookmarks, reading progress/history.
- Workspace-owned: community profile, members, officers, schedules, assignments and rotation.
- Platform-managed: workspace requests, approval history and security records.
- Personal data remains private unless the user explicitly shares a specific item.
- Soft delete, archive, purge and account deletion are distinct concepts.
- Account deletion must account for any Owner responsibility for community-owned records.
- Religious content must retain source, version, reviewer, review status and review history.

### Proposed Owner decisions D1–D7 — NOT APPROVED

| ID | Proposal | Status |
|---|---|---|
| D1 | Account-owned data categories as listed above | PROPOSED |
| D2 | Workspace-owned data categories as listed above | PROPOSED |
| D3 | Platform-managed data categories as listed above | PROPOSED |
| D4 | Personal data sharing requires explicit user action | PROPOSED in detailed form; high-level privacy-by-default is approved by ADR-02B-001 |
| D5 | Soft delete, archive and purge are separate operations | PROPOSED |
| D6 | Owner must resolve workspace responsibility before account deletion | PROPOSED in detailed governance; UX-09 account-deletion guardrail is approved as UX baseline |
| D7 | Religious content requires source, version and human review | APPROVED as content governance principle in product/UX baseline; exact D7 policy wording remains subject to detailed content governance |

No exact retention durations have been selected. Do not invent retention values.

## 5. 02B.4-E — Synchronization baseline

Owner-approved E1–E7 decisions are recorded in `PHASE_02B_SYNC_AND_API_CONTRACT_BASELINE.md`:
- Local-first interaction.
- Android Room + DataStore; Web IndexedDB.
- Transactional Outbox.
- Idempotency and revision checks.
- Manual conflict resolution for schedules, assignments and rotation.
- Tombstone deletion.
- Server-authoritative authorization.

## 6. 02B.4-F — API and cross-platform contract baseline

Owner-approved F1–F8 decisions are recorded in `PHASE_02B_SYNC_AND_API_CONTRACT_BASELINE.md`:
- Shared domain contract.
- REST API envelope.
- Central error registry.
- ETag/If-Match revision control.
- Transactional Outbox domain events.
- TypeScript/Kotlin parity.
- `/api/v1/` versioning; schema/event versions separate.
- Contract tests before platform integration.

## 7. 02B.4-G — Security & Compliance scope

### Owner-approved scope decision

Advanced security/compliance features are deferred as Coming Soon / concept-only until UI/UX is complete. They are not part of the current implementation authorization.

### Core security requirements remain mandatory

- Basic authentication and authorization.
- Workspace and personal-data isolation.
- No exposed secrets in clients or repository.
- Secure session handling.
- Server-authoritative access checks.
- Explicit permission boundaries and safe failure behavior.

### Deferred advanced capabilities

Advanced threat modeling, security monitoring dashboards, compliance workflows, incident-response system and advanced security test suites remain deferred design topics. Deferral does not waive baseline security requirements.

## 8. Approval boundary

This record distinguishes approved constraints from proposals. C7 and D1–D7 must not be treated as approved in full. C1 is approved under Option A, C2 under Option B, C3 under Option A, C4 under Option A, C5 under Option A and C6 under Option A as recorded above. No provisioning, database/schema creation, OAuth setup, application implementation, production migration or merge to main is authorized.

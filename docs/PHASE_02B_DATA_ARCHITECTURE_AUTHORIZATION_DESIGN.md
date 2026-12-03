# NASHIRA v2.0 — Phase 02B.4 Data Architecture & Authorization Design

**Status:** DESIGN_DRAFT — OWNER_REVIEW_REQUIRED  
**Date:** 2026-12-03  
**Repository:** `itsmeferry/nashira.tahlil`  
**Branch:** `feature/phase-02b-technical-foundation-audit`  
**Authority:** Owner-approved Hybrid workspace model and Phase 02B.3 decisions  
**Execution boundary:** Documentation only. No provisioning, schema deployment, migrations, credentials, or application implementation is authorized.

> This document defines a provider-neutral domain and storage design, with a Supabase/PostgreSQL POC mapping where useful. All structures are conceptual and are not executable database migrations.

## 1. Purpose and design principles

Phase 02B.4 translates the approved product decisions into a data architecture that can support Android Native (Kotlin/Jetpack Compose) and Web (React/TypeScript) without making the domain model depend on a specific backend SDK.

Design principles:

1. **Explicit ownership:** every persisted business record has exactly one declared ownership scope: personal user scope or community workspace scope.
2. **Least privilege:** identity does not imply workspace membership; membership does not imply every permission.
3. **Server-authoritative authorization:** client-side filtering and client-supplied IDs are never security boundaries.
4. **Cross-platform contract:** domain identifiers, enums, validation rules, timestamps and serialization semantics are consistent across Kotlin and TypeScript.
5. **Local resilience:** each client may maintain a local durable projection/cache, but local data is not authoritative for shared authorization.
6. **Auditable lifecycle:** membership, workspace requests, role changes, and destructive actions have attributable lifecycle events.
7. **Provider portability:** domain concepts do not expose Supabase-specific types. Provider adapters map domain contracts to provider APIs.
8. **Data minimization:** collect only information needed for the product; avoid sensitive personal data in audit logs.

## 2. Accepted constraints vs proposed design

### 2.1 Owner-approved constraints

- Hybrid model: every authenticated account has a private personal workspace and may join multiple Community/RT workspaces.
- Personal data is private by default. Community membership does not expose personal workspace data.
- Community data is owned by the workspace and permission-scoped.
- Global account identity is separate from workspace roles.
- Supabase is a non-production POC candidate only; production provider is not selected.
- Authentication design is email/password plus Google Sign-In.
- Community workspace creation requires a user request and an authorized administrator's approval/rejection.
- Documentation/design only; no provisioning or implementation.

### 2.2 Proposed technical baseline — not yet Owner-approved

The remainder of this document contains a recommended conceptual model. Exact table names, role names, permission granularity, retention rules, sync semantics, and provider implementation details remain subject to Owner review.

## 3. Domain boundaries and ownership

The domain is divided into four bounded areas:

| Area | Responsibility | Ownership |
|---|---|---|
| Identity | Account profile reference and authentication lifecycle metadata | Global account |
| Workspace & access | Personal/community workspace, membership, invitations, requests and roles | Workspace / global access control |
| Tahlil operations | Officers, schedules, assignments, rotation queues and activity history | Explicit personal or community workspace |
| Personal experience | Bookmarks, reading progress, reading preferences, onboarding and notification preferences | User, unless a future explicit sharing feature says otherwise |
| Governance | Audit events, content provenance/review metadata and policy records | System/workspace as appropriate |

**Ownership rule:** a resource must not be copied into a community workspace merely because its owner joins that community. A future “share to workspace” action must create an explicit, reviewable transfer/copy/share operation with clear visibility and revocation semantics.

### 3.1 Workspace types

- `personal`: exactly one per authenticated account; private to that account.
- `community`: created only after the approved request/approval workflow and required initial administration setup.

A workspace has a stable opaque ID, type, display name, lifecycle state, creation metadata and optional archival metadata. A workspace type is immutable after creation; converting personal to community or vice versa is not supported by this design.

### 3.2 Identity is not membership

The global account represents a person authenticated by NASHIRA. Membership is a separate relation scoped to a workspace. A Google identity and an email/password credential may resolve to the same NASHIRA account only through a safe, explicit account-linking flow; matching email text alone must not silently merge identities.

## 4. Conceptual entity model

The following entities are logical design concepts, not a final physical schema.

| Entity | Key attributes (conceptual) | Purpose |
|---|---|---|
| Account | account_id, status, created_at, updated_at | Global NASHIRA identity reference; credentials remain with the identity provider |
| AccountProfile | account_id, display_name, locale, profile_updated_at | Minimal user-facing profile data |
| Workspace | workspace_id, type, name, status, created_by, created_at | Personal or community ownership boundary |
| WorkspaceMembership | membership_id, workspace_id, account_id, role_id, status, joined_at, ended_at | Explicit user access to one workspace |
| Role | role_id, workspace_type, role_key, display_name | Role catalogue; exact roles remain a decision |
| Permission | permission_key, description | Atomic capability catalogue |
| RolePermission | role_id, permission_key | Maps a role to allowed capabilities |
| WorkspaceRequest | request_id, requester_account_id, proposed_name, status, submitted_at, reviewed_by, reviewed_at, decision_reason | Request/approval workflow for community creation |
| WorkspaceInvitation | invitation_id, workspace_id, target, proposed_role_id, token_digest, expires_at, status | Optional controlled invitation workflow |
| WorkspaceResource | resource_id, workspace_id, resource_type, payload/reference, version, created_by, updated_by, timestamps | Workspace-owned operational records |
| PersonalResource | resource_id, owner_account_id, resource_type, payload/reference, version, timestamps | User-private preferences and personal activity |
| AuditEvent | event_id, actor_account_id, workspace_id?, action, target_type, target_id, occurred_at, correlation_id | Security-relevant lifecycle trail without copying sensitive payloads |
| SyncOperation | operation_id, account_id, workspace_id?, entity_type, entity_id, operation_type, base_version, client_id, created_at | Provider-neutral sync operation envelope; detailed protocol belongs to Phase 02B.5 |

### 4.1 Tahlil operational records

Candidate workspace-owned record families:

- Officer roster and role eligibility.
- Schedules and assigned officers.
- Rotation queues.
- Activity/history records.

Each record must carry one owner scope. If a record belongs to a workspace, it references `workspace_id`; if it is personal, it references `owner_account_id`. The same row must not be ambiguously owned by both. If a future use case requires a shared reference, model an explicit share/relationship entity rather than dual ownership.

### 4.2 Personal experience records

Candidate personal records:

- Bookmarks.
- Reading indices and last-read position.
- Reading preferences (font/translation/display settings).
- Onboarding completion.
- Read/cleared notification state and notification preferences.

These remain private to the account by default. A preference that is purely device-specific may instead remain local and must be labelled as such in the product contract.

## 5. Integrity constraints and invariants

The logical model must enforce the following invariants:

1. Every authenticated account has exactly one personal workspace.
2. A personal workspace has exactly one owning account.
3. A community workspace has no personal owner; its access is through active memberships and permissions.
4. A membership is unique for the pair (workspace_id, account_id) under the chosen lifecycle strategy.
5. Only active memberships are eligible for workspace data access.
6. A workspace resource has exactly one workspace owner; a personal resource has exactly one account owner.
7. Workspace IDs and account IDs supplied by clients are identifiers only, never proof of authorization.
8. A pending workspace request grants no membership, workspace access or authority.
9. The requester cannot approve their own request.
10. Role assignment and approval are server-authorized and produce audit events.
11. Deleting or leaving an account does not silently delete community-owned records.
12. A membership revocation must prevent subsequent authorized reads/writes according to a separately specified session/cache invalidation policy.

The “exactly one personal workspace” invariant requires an atomic, idempotent account-provisioning operation. Retry behavior must not create duplicate personal workspaces.

## 6. Authorization model

### 6.1 Authorization decision inputs

Every protected operation must evaluate, on the trusted server side:

- authenticated account identity;
- target resource ownership scope;
- workspace lifecycle state;
- active membership (for community scope);
- role/permission for the requested action;
- resource-specific constraints, where applicable.

A client-provided `workspace_id`, role label, membership state or owner ID is untrusted input.

### 6.2 Proposed role catalogue for review

This is a starting proposal only, not an Owner decision:

| Proposed role | Intended responsibility | Important boundary |
|---|---|---|
| Workspace Owner | Workspace governance, appoint/remove administrators, transfer ownership, archive workspace | Must not read members' personal workspaces |
| Administrator | Manage membership, requests/invitations and operational configuration | Cannot transfer ownership unless separately granted |
| Moderator | Limited operational moderation and roster/schedule management | No access to identity credentials or private personal data |
| Member | Participate in permitted workspace activities | No role or membership administration |
| Read-only | View explicitly permitted workspace data | No mutation |

For personal workspaces, the account owner is the sole default authority. There is no implicit “support/admin” access to personal content.

### 6.3 Permission matrix — proposed

Legend: **Y** = intended; **C** = conditional on resource policy; **N** = denied by default; **TBD** = requires Owner decision.

| Capability | Owner | Administrator | Moderator | Member | Read-only |
|---|---:|---:|---:|---:|---:|
| View permitted community data | Y | Y | Y | C | C |
| Create/update operational records | Y | Y | C | C | N |
| Manage officer roster | Y | Y | C | N | N |
| Manage schedules/rotation | Y | Y | C | C | N |
| Invite members | Y | C | N | N | N |
| Approve membership/invitations | Y | C | N | N | N |
| Assign roles | Y | C | N | N | N |
| Appoint administrator | Y | TBD | N | N | N |
| Transfer workspace ownership | Y | N | N | N | N |
| Archive/delete workspace | Y | TBD | N | N | N |
| Read member personal data | N | N | N | N | N |

The table intentionally does not grant all members write access. Exact CRUD permissions per resource type, administrator delegation, and the distinction between workspace request approval and member invitation approval remain open.

### 6.4 Community request approval authority

The Owner selected an approval workflow but has not yet specified who bootstraps the first approver. This is a critical unresolved governance dependency.

Safe design requirement:
- A request remains `pending` until an independently authorized reviewer acts.
- A requester cannot approve their own request.
- The approval authority must come from a trusted bootstrap mechanism defined before implementation.
- The system must not assume that any existing community admin can approve global workspace creation unless explicitly authorized.
- An approved request may transition to a setup state before the workspace becomes active if initial ownership/admin assignment is required.

No bootstrap identity, first-admin account, or approval service is being created by this document.

## 7. Supabase/PostgreSQL POC mapping

This section describes a possible mapping only. It is not SQL and must not be applied to a database.

### 7.1 Suggested schema boundaries

- Private/internal identity metadata should be separated from client-facing workspace data.
- Workspace-owned operational tables should include a non-null `workspace_id`.
- Personal tables should include a non-null `owner_account_id`.
- Membership and role mapping tables should be protected from client-controlled privilege escalation.
- Audit events should be append-oriented and not directly editable by ordinary clients.
- Provider auth user IDs should be mapped to a stable domain `account_id`; avoid spreading provider-specific UUID semantics through every domain contract.

### 7.2 RLS policy principles

For every client-exposed table:

1. Enable row-level security explicitly.
2. Default to deny when no policy matches.
3. For personal rows, compare the authenticated identity to the trusted owner mapping.
4. For community rows, require active membership plus the required permission.
5. Apply equivalent authorization to both row visibility and row mutation checks.
6. Protect membership/role tables against users granting themselves access or elevating their own role.
7. Do not trust a client-supplied actor ID, role ID, workspace ID or status field.
8. Use privileged server-side functions only for narrowly scoped workflows; never expose service-role credentials to Android/Web clients.
9. Test anonymous, cross-account, cross-workspace, pending-member, removed-member and role-escalation cases.

Illustrative policy logic (pseudocode, not executable SQL):

```text
ALLOW personal_resource SELECT/UPDATE
  WHEN row.owner_account_id = trusted_account_for(authenticated_subject)

ALLOW community_resource SELECT
  WHEN EXISTS active_membership(authenticated_account, row.workspace_id)
   AND has_permission(authenticated_account, row.workspace_id, requested_action)

DENY workspace_request approval
  WHEN requester_account_id = authenticated_account
   OR NOT has_global_workspace_approval_authority(authenticated_account)
```

RLS is one layer, not a replacement for server-side validation, domain invariants, auditability or client-side safe UX.

### 7.3 Required negative security tests

- Account A cannot read or mutate Account B's personal workspace.
- A community member cannot query any personal workspace of another member.
- A member of Community A cannot access Community B without membership.
- Pending, rejected, cancelled, expired or removed membership grants no access.
- A user cannot set their own role, membership status or workspace owner.
- A requester cannot approve their own workspace request.
- A moderator cannot perform administrator-only operations.
- A stale client cache cannot restore server access after membership revocation.
- Anonymous requests cannot access private or community records.
- No client build contains a service-role secret.

## 8. Client storage and cross-platform persistence boundary

### 8.1 Android Native

Proposed responsibilities:
- Room: structured local records, indexes, relationships and local sync metadata.
- DataStore: small preferences and device/account-local configuration.
- Repository layer: domain-facing access, local transaction boundary and remote adapter orchestration.
- No UI component should access Room or remote SDKs directly.

The precise Room schema, migration chain and encryption requirements remain to be designed. Sensitive auth tokens must be handled by the approved auth SDK/platform secure storage, not copied into ordinary preference tables.

### 8.2 Web

Proposed responsibilities:
- IndexedDB: structured durable local records and sync metadata.
- Browser storage such as localStorage: only small, non-sensitive UI preferences where appropriate; not the system of record for schedules/history.
- Repository layer: domain-facing abstraction equivalent to Android.
- No React component should issue direct provider queries.

IndexedDB schema/versioning and browser quota/error handling are implementation design items for the subsequent storage/sync specification.

### 8.3 Shared contracts

The shared domain contract must define:
- stable ID format and generation rules;
- canonical enum values;
- timestamp format (UTC instants; timezone retained separately where a local schedule is intended);
- nullable vs required fields;
- schema version and forward/backward compatibility;
- validation constraints and error semantics;
- soft-delete/tombstone representation;
- ownership discriminator and owner reference;
- deterministic serialization for sync payloads.

Do not share provider SDK models as domain models. Kotlin and TypeScript implementations should be checked against language-neutral fixtures or schema contracts.

## 9. Legacy localStorage migration inventory

The Phase 02B source audit recorded these keys in `src/App.tsx`:

| Existing key | Proposed target classification | Migration note |
|---|---|---|
| `nashira_officers_v1` | Workspace operational data | Must ask/select personal vs community destination if ownership cannot be inferred safely |
| `nashira_schedules_v1` | Workspace operational data | Preserve assignments and references; validate orphaned officer IDs |
| `nashira_activity_history_v1` | Workspace operational history | Preserve authorship/time metadata where present; do not silently assign to a community |
| `nashira_rotation_queues_v1` | Workspace operational data | Validate queue order and references |
| `nashira_bookmarks_v1` | Personal resource | Default private to the account |
| `nashira_reading_prefs_v1` | Personal/device preference | Owner choice required if both account-sync and device-local settings are supported |
| `nashira_reading_indices_v1` | Personal reading progress | Default private to the account |
| `nashira_last_reading_v1` | Personal reading progress | Default private to the account |
| `nashira_onboarding_completed_v1` | Personal/device preference | Usually device-local; confirm cross-device behavior |
| `nashira_read_notifications_v1` | Personal/device notification state | Determine whether state is account-synced or device-local |
| `nashira_cleared_notifications_v1` | Personal/device notification state | Determine retention and device-local behavior |
| `nashira_notif_prompted_v1` | Device-local preference | Avoid syncing OS permission prompt state across devices |

This is a known-key inventory, not a complete repository-wide storage audit. Other hooks/services may contain additional keys. Before migration implementation, perform a complete static inventory and inspect actual stored payload shapes.

### 9.1 Migration safety requirements

- Never silently upload local records to a community workspace.
- Show the user a clear preview of what will be imported and its destination.
- Default personal records to the user's personal workspace.
- For ambiguous operational data, require an explicit destination choice.
- Validate schema version, IDs, references, timestamps and duplicate handling before import.
- Preserve an export/backup of source data until the import is verified.
- Make import idempotent; retry must not duplicate records.
- Record migration outcome and recoverable errors without logging sensitive payloads.
- Do not delete local source data until the user has confirmed successful migration and a recovery window is defined.

## 10. Data lifecycle, export and deletion — requirements only

These are requirements to resolve before production approval, not final retention decisions:

- Account export must distinguish personal data from workspace-owned data.
- Account deletion must not erase community records owned by a workspace; attribution may need anonymization or transfer under an approved policy.
- Workspace deletion/archive must define impact on members, schedules, history and legal/audit retention.
- Membership removal must immediately deny new server access and define cache invalidation on all clients.
- Invitations and pending requests require expiry and cleanup policies.
- Audit logs must have a documented retention period and avoid sensitive content.
- Backups and restore procedures must include deletion/retention semantics.
- Data subject requests and applicable Indonesian privacy obligations require legal/product review before production launch.

## 11. Open decisions and dependencies

| ID | Decision required | Why it blocks final design |
|---|---|---|
| DA-001 | Approver bootstrap for first Community Workspace request | No safe approval authority exists until defined |
| DA-002 | Final role catalogue and permission granularity | Determines authorization and RLS test matrix |
| DA-003 | Can existing community Owners/Admins approve new workspace creation? | Global authority vs workspace-local authority |
| DA-004 | Invitation and membership approval policy | Distinct from workspace creation approval |
| DA-005 | Personal-to-community share/copy semantics | Prevents accidental data exposure |
| DA-006 | Account deletion, export and retention policy | Determines lifecycle and ownership transfer |
| DA-007 | Device-local vs account-synced preferences | Determines storage ownership |
| DA-008 | Full legacy localStorage key/payload inventory | Required for safe migration |
| DA-009 | Stable ID strategy and schema compatibility policy | Required for cross-platform and sync contract |
| DA-010 | Resource-level write permissions for members/moderators | Required for least-privilege matrix |

## 12. Acceptance criteria for Phase 02B.4 review

- [ ] Every domain entity has explicit ownership and lifecycle.
- [ ] Personal and community scopes are unambiguous.
- [ ] Role and permission proposal is reviewed; unresolved roles are not silently treated as approved.
- [ ] Community request approval authority is defined or explicitly carried as a blocker.
- [ ] RLS/authorization invariants and negative tests are documented.
- [ ] Android Room, Web IndexedDB and remote storage responsibilities are separated.
- [ ] Shared cross-platform serialization and ID requirements are documented.
- [ ] Legacy storage inventory is marked complete or its gaps are explicitly accepted.
- [ ] Export, deletion, retention and membership-revocation requirements are reviewed.
- [ ] Owner explicitly approves the Phase 02B.4 design baseline before downstream provisioning or implementation.

## 13. Disposition

**Phase 02B.4:** DESIGN_DRAFT — OWNER_REVIEW_REQUIRED.

The Hybrid ownership boundary and Phase 02B.3 identity decisions are treated as accepted constraints. The detailed entities, proposed roles, permission matrix, RLS principles and migration classifications are design recommendations awaiting Owner review.

**Not authorized:** Supabase project creation, database/schema/table/policy creation, OAuth client setup, credential generation, billing activation, production data migration, Android/Web application implementation, or merge to `main`.

**Next logical design package:** Phase 02B.5 — Synchronization Protocol & Conflict Resolution, after the Owner reviews the data ownership and authorization baseline.

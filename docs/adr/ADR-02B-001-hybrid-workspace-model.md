# ADR-02B-001 — Hybrid Personal and Community Workspace Model

**Status:** ACCEPTED — HIGH-LEVEL PRODUCT DECISION  
**Decision date:** 2026-12-03  
**Owner:** itsmefsw  
**Phase:** 02B — Technical Foundation  
**Scope:** Product tenancy and workspace ownership model

## Context

NASHIRA supports individual use as well as coordinated activity by a community or RT. A single undifferentiated data scope risks exposing private personal information to community members or mixing personal preferences with shared operational records.

## Decision

The Owner confirms the **Hybrid** model:

1. Every authenticated account has a private personal workspace.
2. An account may join one or more community/RT workspaces when invited or explicitly granted access.
3. Personal workspace data is private to its owner unless the owner explicitly shares a specific item through a separately defined sharing mechanism.
4. Community/workspace data is owned by the workspace and accessible only to authorized members according to workspace roles and policies.
5. Membership in a community workspace does not grant blanket access to the member's personal workspace.
6. Account identity is global; workspace membership and roles are scoped to each workspace.

## Consequences

- All workspace-owned records must carry an explicit workspace scope/owner reference.
- Personal records must have explicit user ownership.
- Authorization must validate both identity and workspace membership/role for every protected operation.
- Web and Android clients must not rely on client-side filtering as an authorization boundary.
- Server-side authorization/RLS policies and negative isolation tests are mandatory before cloud data is used.
- Workspace invitations, role matrix, ownership transfer, member removal, workspace deletion and personal-to-workspace sharing require a separate detailed authorization design and Owner review.
- Guest/local-only data migration into an account or workspace requires an explicit, user-visible ownership choice; no silent transfer is permitted.

## Not decided by this ADR

- Backend/authentication provider.
- Exact role names and permission matrix.
- Who may create a community workspace.
- Invitation expiry and acceptance flow.
- Workspace ownership transfer and deletion policy.
- Whether prayer reminders/settings synchronize between devices.
- Conflict resolution semantics for schedules, rotation queues and history.

## Acceptance criteria for implementation design

- A user cannot read or mutate another user's private workspace.
- A workspace member can access only workspaces where membership is active and permissions allow the operation.
- Removing a member revokes subsequent access according to a defined session/token invalidation policy.
- Workspace ID and owner ID are validated server-side; client-supplied IDs alone never confer access.
- Automated tests include cross-user and cross-workspace access-denial cases.
- Export and account deletion distinguish personal data from community-owned data and define what happens to records created by a departing member.

## Approval record

The Owner explicitly replied “Iya hybrid” in the Phase 02B architecture discussion on 2026-12-03. This is approval of the high-level Hybrid workspace model only, not approval of a backend provider or implementation start.

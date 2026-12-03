# ADR-02B-002 — Identity, Authentication and Community Workspace Entry Policy

**Status:** ACCEPTED — DESIGN BASELINE ONLY  
**Decision date:** 2026-12-03  
**Owner:** itsmefsw  
**Phase:** 02B.3 — Backend & Identity Architecture  
**Implementation authorization:** NOT GRANTED

## Context

NASHIRA v2.0 requires global account identity and cloud capability across separate Android Native and Web clients. The accepted tenancy model is Hybrid: every account has a private personal workspace and may participate in multiple Community/RT workspaces. Provider selection, sign-in methods and the community workspace entry policy must be explicit before implementation.

## Owner decisions

The Owner explicitly selected:

1. **Backend candidate:** Supabase for a non-production proof-of-concept (POC) only.
2. **Authentication:** Email/password plus Google Sign-In (the previously presented "social" option).
3. **Community workspace creation:** users may submit a request; an authorized administrator must approve or reject it before a Community Workspace is created/activated.

These decisions establish a design baseline. They do not select Supabase as the production provider and do not authorize provisioning or implementation.

## Design consequences

### Provider boundary

- Supabase may be used as the reference target when drafting provider-specific POC architecture, including PostgreSQL, Supabase Auth and Row Level Security (RLS).
- All domain and application contracts should remain provider-neutral where practical.
- A future POC must validate Android Kotlin integration, Web integration, RLS isolation, identity lifecycle, email delivery, Google OAuth configuration, synchronization behavior and cost assumptions.
- Production selection requires a separate Owner decision after POC evidence, security review and cost review.
- No Supabase organization/project, database, schema, migration, OAuth client, API key, secret, billing plan or cloud resource is authorized by this ADR.

### Authentication design

- The planned sign-in methods are email/password and Google Sign-In.
- Email verification, password reset, secure session renewal/revocation, sign-out, account recovery and account deletion/export must be specified in the identity lifecycle.
- Google Sign-In must resolve to the same global NASHIRA account when the user intentionally links or verifies matching identities; account-linking and collision behavior require explicit security rules.
- Authentication proves account identity; it does not itself grant access to a Community Workspace.
- Workspace authorization must be evaluated independently for every protected operation.
- Exact MFA policy, provider account-linking behavior, session lifetime and recovery safeguards remain open design details.

### Community workspace request and approval

- A user can submit a Community Workspace creation request.
- A request must have a defined lifecycle (at minimum: pending, approved, rejected, cancelled) and auditable requester/reviewer timestamps and decision metadata.
- Approval must be performed by an authorized administrator, not by the requesting user acting on their own request.
- A request does not create membership or grant access to community data before approval and the required owner/admin setup.
- Duplicate requests, rejection reason visibility, resubmission, request expiry, abuse controls and notification behavior require detailed design.
- The identity of the initial approving administrator and the authority to appoint subsequent administrators remain unresolved.
- The policy for existing community administrators creating additional workspaces, and whether an approved request creates a workspace immediately or enters a setup state, remains unresolved.

## Invariants carried forward from ADR-02B-001

1. Every authenticated account has a private personal workspace.
2. A user may join multiple Community/RT workspaces.
3. Personal workspace data remains private unless specific data is explicitly shared through an approved mechanism.
4. Community data is workspace-owned and access is permission-scoped.
5. Community membership never grants blanket access to personal data.
6. Global account identity is separate from workspace roles.
7. Client-supplied workspace IDs or client-side filtering never constitute authorization.

## Not decided

- Production backend provider.
- Detailed role and permission matrix (Owner, administrator, moderator, member, read-only, etc.).
- Who may approve the first workspace request and how that authority is bootstrapped.
- Workspace ownership transfer, administrator succession, member removal and workspace deletion.
- Exact request review SLA, expiry, duplicate handling and appeal/resubmission rules.
- Account linking, MFA, session lifetime, device/session revocation and recovery policy.
- Guest/local-only data migration and consent.
- Data retention, export and deletion behavior for workspace-owned records.
- Synchronization conflict resolution.

## Acceptance criteria before implementation

- Email/password and Google Sign-In identity flows are specified for both Android and Web.
- Account linking and collision cases cannot silently merge accounts or expose data.
- Every account receives exactly one private personal workspace under a defined invariant.
- Workspace request/approval transitions are specified and auditable.
- Only an authorized administrator can approve a request.
- No workspace data is readable before membership and permission checks succeed.
- RLS/authorization tests cover cross-user, cross-workspace and pending-request denial cases.
- Session revocation behavior after member removal is specified.
- Data export/deletion distinguishes personal and workspace-owned records.

## Approval record

The Owner provided the Phase 02B.3 decision on 2026-12-03: Provider `poc`, Authentication `social`, Community Workspace `approval`. In the choice definitions presented to the Owner, `social` means email/password plus Google Sign-In, and `approval` means users can request workspace creation subject to administrator approval.

**This ADR approves documentation/design only. No provisioning, application implementation, schema creation or production selection is authorized.**

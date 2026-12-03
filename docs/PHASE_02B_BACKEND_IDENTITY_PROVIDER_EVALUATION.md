# Phase 02B.3 — Backend & Identity Provider Evaluation

**Status:** OWNER_DECISIONS_RECORDED — DESIGN_ONLY — POC_NOT_PROVISIONED  
**Date:** 2026-12-03  
**Product tenancy decision:** Hybrid workspace model accepted (ADR-02B-001)  
**Owner decision (2026-12-03):** Supabase approved as a non-production POC candidate only. No provider has been provisioned; production provider remains undecided.

## 1. Evaluation scope

Evaluate backend candidates for NASHIRA v2.0's confirmed requirements:

- Kotlin + Jetpack Compose Android client and separate React + TypeScript Web client.
- Email/password plus Google Sign-In (Owner-approved design direction); email verification, account recovery and identity linking require detailed design.
- Hybrid tenancy: private personal workspace plus optional Community/RT workspaces.
- Workspace-scoped membership and role authorization.
- Relational schedules, officers, assignments, rotation queues and activity history.
- Provider-neutral sync protocol: outbox, idempotency, server revisions, retries, tombstones and conflict handling.
- Local-first operation with Room on Android and IndexedDB on Web.
- Export, account deletion, privacy and auditable content delivery.
- Controlled early-stage cost; no assumption that free tier is suitable for production.

## 2. Shortlist

Candidates compared: Supabase, Firebase and Appwrite. Pricing and quotas below are the published figures found on official provider pages during this research date. They can change and must be rechecked before purchase or production launch.

| Dimension | Supabase | Firebase | Appwrite |
|---|---|---|---|
| Primary data model | PostgreSQL relational | Firestore document DB / Realtime Database | Appwrite Databases (TablesDB default; additional database options by plan) |
| Auth | Supabase Auth | Firebase Authentication | Appwrite Account/Auth |
| Authorization model | PostgreSQL Row Level Security (RLS), SQL policies | Security Rules, custom claims and server-side IAM | Collection/table and document permissions, teams/roles |
| Android/Web client support | Kotlin/Android and JS clients | Mature Android and Web SDKs | Android and Web SDKs |
| Realtime | Postgres Changes / Broadcast / Presence | Firestore listeners / Realtime Database | Realtime subscriptions |
| Server-side functions | Edge Functions | Cloud Functions / Cloud Run ecosystem | Appwrite Functions |
| Relational workspace model | Strong native fit | Requires denormalized document design and careful rules | TablesDB supports structured records; relational behavior should be verified against required query patterns |
| Complex transactional workflows | PostgreSQL transactions and constraints | Firestore transactions/batched writes with document-oriented constraints | Transaction support and limits must be checked against exact plan/API |
| Free tier snapshot | $0; 500 MB DB, 50,000 MAU, 5 GB egress, 1 GB storage; free projects pause after 1 week inactivity | Spark: no-cost quotas; Firestore standard includes 1 GiB stored, 20K writes/day, 50K reads/day, 20K deletes/day and 10 GiB/month egress | $0; 75K MAU, 5 GB bandwidth, 2 GB storage, 750K executions; 1 database, 1 bucket, 2 functions/project; free projects pause after 1 week inactivity |
| Published paid entry | Pro from $25/month; compute/project details and usage add-ons apply | Blaze pay-as-you-go; costs vary by product and region | Pro from $25/month; database compute and usage details apply |
| Main strengths for NASHIRA | SQL, relational integrity, RLS, migrations and explicit data ownership | Mature mobile SDKs, integrated messaging/analytics and broad Google ecosystem | Integrated backend toolkit, permissions, functions and hosting options |
| Main risks/trade-offs | Free projects pause; backups/production protections and compute costs need planning | NoSQL data modeling and rules complexity for multi-workspace relational data; usage can become multi-product billing | Validate Kotlin SDK maturity, transaction/query needs, service quotas and platform-specific integration before committing |

## 3. Provider analysis

### 3.1 Supabase

**Why it fits**

- PostgreSQL is a natural model for users, personal workspaces, community workspaces, memberships, roles, schedules, officers, assignments and append-oriented history.
- Foreign keys, uniqueness constraints, transactions and migrations support data integrity.
- RLS can enforce user/workspace isolation at the database boundary when policies are correctly designed and tested.
- Auth, database, storage, realtime and Edge Functions are integrated in one platform.
- SQL schema and migration history are portable compared with a provider-specific document data model, although Supabase Auth and service APIs still create integration coupling.

**Risks and controls**

- RLS policy mistakes can expose cross-workspace data. Every table exposed to clients needs explicit policy review and negative tests.
- Never ship service-role credentials in Android or Web clients.
- Free projects pause after one week of inactivity and do not include automatic backups; this is suitable for evaluation, not an assumed production SLA.
- Production requires a backup/recovery, monitoring, email delivery and spend-control plan.
- Realtime should not be used as the sync protocol itself; durable sync must use server revisions and idempotent operations.

**Assessment:** Strongest architectural fit for NASHIRA's relational Hybrid workspace and audit/history needs.

### 3.2 Firebase

**Why it fits**

- Mature Android and Web SDK ecosystem.
- Authentication and Firebase Cloud Messaging are established parts of the platform.
- Firestore supports offline persistence and realtime listeners on supported client SDKs.
- Spark provides no-cost quotas and does not require a payment method for most no-cost services.

**Risks and controls**

- Workspace membership, schedules, rotation queues and history require careful document denormalization and query/index design.
- Security Rules must be designed and tested for every path; a correct client query is not an authorization guarantee.
- Cross-document invariants and transactional workflows require careful design within Firestore transaction/batch constraints.
- Exceeding a Spark quota can stop use of that product for the rest of the billing cycle; moving to Blaze enables pay-as-you-go and requires billing configuration.
- Cloud Functions, Storage and other services may introduce separate billing dimensions.

**Assessment:** Strong mobile ecosystem, but less natural than PostgreSQL for the current relational domain and workspace authorization model.

### 3.3 Appwrite

**Why it fits**

- Integrated authentication, databases, storage, functions and realtime.
- Team/role and permission concepts can support workspace membership patterns.
- Published free plan offers 75K MAU, 5 GB bandwidth, 2 GB storage and 750K executions, subject to project/function/database limits.
- Hosted or self-hosted deployment options may provide operational flexibility.

**Risks and controls**

- Verify Android/Kotlin SDK maturity and feature parity for all required authentication and realtime flows.
- Confirm transaction, indexing, query and permission behavior against the exact workspace data model.
- Self-hosting transfers responsibility for upgrades, backups, monitoring, security patching and availability to the project operator.
- Free projects pause after one week of inactivity; function limit is two per project in the current free plan.

**Assessment:** Viable alternative, but more technical validation is required before selecting it as the core system of record.

## 4. Recommendation

**Recommended candidate for a proof-of-concept: Supabase. Not yet selected as the production provider.**

Reasons:
1. PostgreSQL maps directly to NASHIRA's relational domain and Hybrid workspace ownership.
2. RLS provides a database-level authorization mechanism that can be tested against private and community isolation requirements.
3. SQL constraints and transactions help protect schedule/assignment/rotation invariants.
4. The same provider can serve Android and Web clients through documented APIs and client libraries.
5. The data model and migration history are easier to inspect and reason about than a heavily denormalized document model for this use case.

This recommendation is an architectural assessment, not a claim that Supabase is universally better or guaranteed cheaper. A proof-of-concept must validate Kotlin integration, RLS policy behavior, email deliverability, sync protocol and operational costs before production selection.

## 5. Proposed Hybrid identity and authorization model

Provider-neutral conceptual entities:

- `users`: global account identity/profile reference.
- `workspaces`: workspace ID, type (`personal` or `community`), display metadata and lifecycle.
- `workspace_memberships`: workspace ID, user ID, role, membership status and audit timestamps.
- `workspace_invitations`: workspace ID, invite target, role proposal, expiry and acceptance status.
- `workspace_resources`: schedules, officers, assignments and queues carrying explicit workspace ownership.
- `personal_resources`: private preferences, bookmarks and reading state carrying explicit user ownership.
- `audit_events`: actor, workspace scope, action type, resource reference and timestamp; avoid storing sensitive content in logs.

These are conceptual entities only; no SQL schema or production table has been created.

Authorization invariants:

1. Every account can access its own personal workspace only.
2. Community data access requires active membership and permission for that action.
3. Client-supplied workspace IDs never grant access by themselves.
4. Membership removal must revoke subsequent access according to a defined token/session policy.
5. Personal records are never implicitly visible to workspace admins.
6. A user's departure must not silently delete workspace-owned records; ownership and retention rules must be explicit.
7. Workspace creation, invitations, role assignment and ownership transfer must be server-authorized.
8. Automated tests must include cross-user and cross-workspace denial cases.

## 6. Proposed identity lifecycle

The current product direction includes email/password authentication, email verification and recovery. The implementation design should cover:

1. Sign up and verification.
2. Sign in and session renewal.
3. Password reset and email change verification.
4. Sign out and local session cleanup.
5. Account deletion request and confirmation.
6. Data export before deletion.
7. Guest/local-only data migration into a personal workspace with explicit user consent.
8. Community invitation acceptance and membership removal.
9. Account recovery and multi-device session behavior.

No authentication code, provider project, API key or database has been created.

## 7. Cost and production readiness notes

Free-tier quotas are development constraints, not a production reliability commitment.

Before launch, estimate:
- Active users and authentication email volume.
- Database size, query/write volume and realtime fan-out.
- Egress and file storage.
- Backup retention and restore drills.
- Edge/function invocations.
- Logs/monitoring and support needs.
- Email provider configuration and deliverability.
- Data export/deletion workload.

For Supabase specifically, the current pricing page lists Pro from $25/month, while compute, additional projects, egress and storage can affect total spend. The free tier currently lists 500 MB database, 50K MAU, 5 GB egress and 1 GB storage, and free projects pause after one week inactive. Recheck live pricing before any purchase.

## 8. Owner decisions recorded — 2026-12-03

- [x] Hybrid personal + community workspace model — accepted; ADR-02B-001.
- [x] Supabase as a non-production POC candidate only — accepted; ADR-02B-002.
- [x] Authentication design: email/password plus Google Sign-In — accepted; ADR-02B-002.
- [x] Community workspace creation: user request followed by authorized administrator approval/rejection — accepted; ADR-02B-002.
- [ ] Define exact workspace role and permission matrix.
- [ ] Define initial approving-administrator bootstrap and administrator succession.
- [ ] Define guest-to-account data migration and consent behavior.
- [ ] Define account deletion/export and workspace-owned data retention policy.
- [ ] Define account linking, MFA, session lifetime/revocation and recovery safeguards.
- [ ] Approve a production provider only after POC evidence, security review, cost review and explicit Owner sign-off.

The Owner's approval is limited to documentation and design. It does not authorize Supabase provisioning, database/schema creation, OAuth setup, credential generation, billing activation or application implementation.

## 9. Official references

Research snapshot: 2026-12-03. Pricing/quota figures are provider-published and subject to change.

- Supabase pricing: https://supabase.com/pricing
- Supabase billing and free project behavior: https://supabase.com/docs/guides/platform/billing-on-supabase
- Firebase pricing plans: https://firebase.google.com/docs/projects/billing/firebase-pricing-plans
- Firebase pricing: https://firebase.google.com/pricing
- Appwrite pricing: https://appwrite.io/pricing
- Appwrite free-plan function limit change: https://appwrite.io/changelog/entry/2026-01-08

## 10. Disposition

**Hybrid workspace model:** accepted and recorded in ADR-02B-001.

**Backend provider:** Supabase approved for a non-production POC only. Production provider remains undecided. See `docs/adr/ADR-02B-002-identity-auth-community-approval.md`.

**Authentication:** email/password plus Google Sign-In approved as the design direction.

**Community workspace creation:** request-and-admin-approval policy approved as the design direction.

**Implementation/provisioning:** not authorized. No provider project, database, schema, OAuth client, API key, credential, billing plan or authentication integration has been provisioned or implemented.

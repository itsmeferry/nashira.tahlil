# Synchronization Protocol — NASHIRA v2.0

**Status:** DESIGN DRAFT — OWNER REVIEW REQUIRED  
**Decision trace:** E1–E7  
**Implementation:** Not authorized

## 1. Goals and constraints

The sync protocol supports local-first interaction across Android and Web while keeping server authorization authoritative. It must handle intermittent connectivity, duplicate delivery, concurrent edits, account switching, membership revocation and deletion propagation.

Approved design decisions:
- E1 local-first interaction.
- E2 Android Room + DataStore; Web IndexedDB.
- E3 Transactional Outbox.
- E4 idempotency and revision checks.
- E5 manual conflict resolution for schedules, assignments and rotation.
- E6 tombstone deletion.
- E7 server-authoritative authorization.

## 2. Conceptual data flow

1. User initiates an action.
2. Client validates basic input and local domain constraints.
3. Local transaction updates the local projection and writes an Outbox operation atomically.
4. UI reflects local state as Pending Sync, not Synced.
5. Sync worker selects eligible operations for the currently authenticated account.
6. Server authenticates the caller and authorizes the operation against current ownership, membership and role.
7. Server validates idempotency key and expected aggregate revision.
8. Server commits the domain mutation and corresponding event/outbox record transactionally.
9. Client receives authoritative result and revision, marks operation acknowledged and updates local projection.
10. Conflicts or permanent failures remain visible for resolution; no false success is shown.

This is a conceptual sequence, not an implementation specification for a particular provider.

## 3. Outbox operation model (proposed)

Candidate fields:
- operation ID (globally unique opaque value).
- account ID / authenticated principal binding.
- aggregate type and ID.
- workspace scope where applicable.
- operation type and schema version.
- payload reference or minimal payload.
- base revision.
- dependency operation IDs.
- created-at timestamp.
- attempt metadata.
- state.

Candidate states:
- Pending.
- In Flight.
- Acknowledged.
- Retry Scheduled.
- Conflict.
- Rejected.
- Quarantined.

State names and transitions require detailed contract review before implementation.

## 4. Idempotency

- Every retryable mutation has a stable operation identity.
- Server stores the operation outcome for the approved idempotency retention window.
- Repeating the same key and same semantic payload returns the prior outcome without duplicate side effects.
- Reusing a key with a different payload is rejected.
- Idempotency scope must include the authenticated principal and operation context.
- Retention duration remains undecided.

## 5. Revisions and concurrency

- Server assigns the authoritative revision to mutable aggregates.
- Client submits the base revision it last observed.
- Server compares the expected revision before committing.
- A mismatch returns a conflict/precondition result and does not silently overwrite.
- Revisions are opaque concurrency tokens; clients must not synthesize them.
- Exact revision format and ETag mapping remain open.

## 6. Conflict strategy

| Domain | Approved direction | UX consequence |
|---|---|---|
| Schedule | Manual conflict resolution | Compare local/server changes; explicit user choice |
| Assignment | Manual conflict resolution | Preserve assignment integrity; human confirms |
| Rotation | Manual conflict resolution | No silent queue advancement or overwrite |
| Preferences | Candidate merge/LWW behavior only where safe | Detailed per-field policy remains open |
| Bookmarks | Candidate identity-based merge | Duplicate and deletion semantics need detail |
| Reading progress | Candidate deterministic merge | Progress semantics need detail |
| Membership/roles | Server authoritative | Local optimistic grants are prohibited |

Only manual conflict resolution for schedules, assignments and rotation plus server-authoritative authorization are explicitly approved. Other merge strategies in this table are proposals, not approved decisions.

## 7. Retry and ordering

- Retry transient transport/server errors with bounded exponential backoff and jitter.
- Do not retry permanent validation/authorization failures indefinitely.
- Respect dependency ordering for operations that require prior creation or membership activation.
- Avoid concurrent sends for the same aggregate unless ordering semantics are explicitly supported.
- Provide a safe pause/resume mechanism for re-authentication.
- Exact retry limits and jitter parameters remain open.

## 8. Tombstones and deletion

- Deletion creates a tombstone rather than immediately erasing all local evidence.
- Tombstone carries stable identity, scope, revision and deletion metadata as permitted.
- Stale replicas must not resurrect tombstoned data.
- Purge is a separate retention-governed process.
- Tombstone retention and purge conditions remain open and must align with legal, recovery and privacy requirements.

## 9. Account switching and membership revocation

- Outbox operations are bound to the account context that created them.
- Pending operations from Account A must never be uploaded while Account B is active.
- On sign-out/account switch, pending operations are retained in a quarantined account-specific partition or handled by an explicitly approved safe policy.
- Membership revocation must stop future reads/writes and trigger local cache invalidation according to a defined policy.
- Exact offline revocation behavior and session/token invalidation remain open.

## 10. Observability and privacy

- Use correlation identifiers and non-sensitive operation diagnostics.
- Do not log private reading content, access tokens or unnecessary personal payloads.
- Sync status must distinguish Pending, Syncing, Synced, Offline, Failed and Conflict.
- "Synced" is shown only after server acknowledgement.

## 11. Acceptance scenarios

- Duplicate delivery creates one domain effect.
- Same idempotency key with different payload is rejected.
- Stale revision produces a conflict.
- Out-of-order dependent operations are not applied incorrectly.
- Offline deletion propagates via tombstone.
- Old replica cannot resurrect a deleted record.
- Account switch cannot cross-upload queued mutations.
- Revoked membership cannot continue protected writes.
- Schedule, assignment and rotation conflicts require explicit human resolution.
- Server rejection never appears as a successful sync.

## 12. Open decisions

- Exact outbox schema/state machine.
- Idempotency key format and retention.
- Revision token format.
- Retry limits and backoff values.
- Dependency ordering and per-aggregate serialization.
- Tombstone retention/purge.
- Cache invalidation after membership revocation.
- Merge semantics for preferences, bookmarks and reading progress.
- Offline behavior for consequential actions.

## 13. Approval boundary

This protocol is a design draft based on E1–E7. It does not create a sync engine, worker, database table, API endpoint, provider resource or migration.

# Phase 02B — Synchronization and API Contract Decision Baseline

**Status:** OWNER-APPROVED DESIGN DECISIONS — DETAILED CONTRACTS PENDING  
**Date:** 2026-12-03  
**Scope:** Phase 02B.5 synchronization baseline and Phase 02B.6 API/domain contract baseline  
**Authorization:** Documentation/design only; no implementation or provisioning.

## 1. Purpose

Preserve the Owner's E1–E7 synchronization decisions and F1–F8 API/domain-contract decisions as explicit, traceable design constraints. This record does not define final SQL tables, endpoint payloads, Kotlin code, TypeScript code or deployed infrastructure.

## 2. Synchronization decisions — E1 to E7

| ID | Owner-approved decision | Required design consequence |
|---|---|---|
| E1 | Local-first interaction | UI may operate against durable local state while clearly reporting sync status |
| E2 | Android Room + DataStore; Web IndexedDB | Platform-specific persistence adapters must honor shared domain semantics |
| E3 | Transactional Outbox | Mutations requiring sync are represented as durable operations before delivery |
| E4 | Idempotency and revision checks | Retries must not duplicate effects; stale base revisions must be detected |
| E5 | Manual conflict resolution for schedules, assignments and rotation | No silent Last Write Wins for these domains |
| E6 | Tombstone deletion | Deletion intent must propagate across replicas and survive offline periods |
| E7 | Server-authoritative authorization | Local state and client-supplied identifiers never grant shared-resource permission |

All E1–E7 decisions were explicitly accepted by the Owner. The table records decisions, not implementation status.

## 3. API/domain contract decisions — F1 to F8

| ID | Owner-approved decision | Required design consequence |
|---|---|---|
| F1 | Shared domain contract is the source of truth for Android and Web | Define canonical domain vocabulary, identifiers, enums and invariants |
| F2 | REST API with standard request/response envelope | Document consistent success and error envelope patterns |
| F3 | Central error code registry | Stable machine-readable error codes with user-safe messages |
| F4 | Revision concurrency using ETag/If-Match | Mutations carry/validate expected revision and handle precondition failure |
| F5 | Domain events use Transactional Outbox | Event publication is coupled to durable domain mutation |
| F6 | TypeScript/Kotlin parity for fields, nullability and validation | Contract fixtures and parity tests required |
| F7 | API prefix `/api/v1/`; schema/event versions separate | API compatibility and schema/event evolution are independently governed |
| F8 | Contract tests required before platform integration | Client integration is blocked until contract fixtures/tests are agreed |

All F1–F8 decisions were explicitly accepted by the Owner. The detailed contract documents remain a deliverable, not a completed implementation.

## 4. Proposed documentation deliverables

The following detailed contract specifications should be produced in the documentation workstream:
- API request/response envelope.
- Domain model catalogue.
- Domain event catalogue.
- Cross-platform data contract.
- Error code registry.
- API/schema/event versioning policy.
- Validation rules.
- Contract test strategy.

No endpoint, field, SQL schema, event payload or error code should be treated as final solely because it appears in a proposal. Each detailed contract requires traceability to approved requirements and review.

## 5. Synchronization design topics still requiring detail

- Operation lifecycle and outbox states.
- Client/device identity and operation identity.
- Idempotency retention and replay semantics.
- Revision source and conflict response behavior.
- Retry/backoff and dependency ordering.
- Tombstone retention and safe purge conditions.
- Manual conflict resolution UX and server acceptance.
- Membership revocation and local cache invalidation.
- Data recovery and migration from current Web localStorage.

## 6. Acceptance criteria before implementation

- Every shared domain object has a canonical schema and version.
- Kotlin and TypeScript contract fixtures agree on names, nullability, validation and serialization.
- REST envelope and error registry are documented.
- ETag/If-Match behavior is specified for reads and writes.
- Transactional Outbox event guarantees and idempotency semantics are documented.
- Conflict handling for schedules, assignments and rotation is explicit.
- Tombstone and retention behavior is defined.
- Authorization remains server-authoritative.
- Contract tests are specified and reviewed.
- Owner approves the complete Phase 02B package separately.

## 7. Authorization boundary

This document records approved design decisions only. It does not authorize source code, API server implementation, database schema creation, Supabase provisioning, migrations, OAuth setup, production selection or merge to main.

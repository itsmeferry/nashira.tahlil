# Contract Test Strategy — NASHIRA v2.0

**Status:** TEST STRATEGY DRAFT — OWNER REVIEW REQUIRED  
**Decision trace:** F6, F8  
**Implementation:** Not authorized

## 1. Purpose

Prevent Android, Web and backend contract drift by validating shared fixtures, serialization, nullability, validation outcomes, version compatibility and authorization boundaries before platform integration.

## 2. Test layers

| Layer | Objective | Evidence |
|---|---|---|
| Schema validation | JSON fixtures match canonical contract | Valid/invalid fixture report |
| TypeScript parity | Web model accepts/rejects expected fixtures | Test report |
| Kotlin parity | Android model accepts/rejects same fixtures | Test report |
| Serialization round-trip | No semantic loss on encode/decode | Canonical comparison |
| Domain invariants | Invalid transitions are rejected | Rule-to-test mapping |
| API contract | Request/response/error envelopes remain stable | Contract test report |
| Concurrency | ETag/If-Match and stale revisions behave correctly | Conflict fixtures |
| Idempotency | Duplicate/replayed operations do not duplicate effects | Replay test report |
| Authorization | Cross-user/workspace access is denied | Negative security test report |
| Event contract | Event envelope, version and duplicate delivery are handled | Consumer fixture report |
| Migration | Local schema/data upgrades preserve supported records | Migration test report |

## 3. Golden fixtures

Each model and event should include:
- Minimal valid case.
- Fully populated valid case.
- Optional field omitted.
- Explicit null where allowed.
- Invalid type.
- Invalid enum.
- Boundary values.
- Unknown additive field.
- Unsupported schema version.

Fixtures use synthetic data only.

## 4. Required critical scenarios

- A user cannot read or mutate another user's Personal Workspace.
- Community member can access only active authorized workspace scopes.
- Pending request/invitation cannot access community data.
- Platform Admin initial Owner assignment does not grant content access.
- Revoked membership prevents subsequent protected access.
- Duplicate schedule/assignment/rotation operations do not duplicate effects.
- Stale revision triggers conflict behavior.
- Tombstone prevents stale offline replica resurrection.
- Account switching never uploads pending operations under another account.
- Unreviewed religious content cannot be published.
- Notification target is re-authorized at open time.

## 5. Execution gates

Before platform integration:
- Canonical schema and golden fixtures approved.
- TypeScript and Kotlin parity tests pass.
- API and event contract tests pass.
- Critical authorization negative tests pass.
- Version compatibility and migration tests are defined.
- Test evidence is reviewed and Owner approves the relevant implementation phase.

## 6. Reporting

Each run records contract version, client version, test suite version, environment, pass/fail summary and non-sensitive diagnostics. Never include production secrets or real personal content in fixtures/logs.

## 7. Approval boundary

This is a test strategy only. No test source code, CI workflow, environment or integration test infrastructure has been created or modified.

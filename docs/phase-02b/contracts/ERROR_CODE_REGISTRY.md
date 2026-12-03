# Error Code Registry — NASHIRA v2.0

**Status:** PROPOSED REGISTRY — OWNER REVIEW REQUIRED  
**Decision trace:** F3  
**Implementation:** Not authorized

## 1. Principles

- Codes are stable machine-readable identifiers; user-facing text may evolve.
- Do not expose stack traces, SQL, provider internals, tokens or private payloads.
- Client behavior branches on code/category, not localized message text.
- Every error includes a safe recovery path where possible.
- Authentication and authorization errors remain distinguishable internally without leaking protected resource existence.

## 2. Candidate registry

| Code | Category | Meaning | Suggested client behavior |
|---|---|---|---|
| AUTH_UNAUTHENTICATED | Authentication | No valid authenticated session | Re-authenticate |
| AUTH_SESSION_EXPIRED | Authentication | Session expired/revoked | Re-authenticate; preserve safe local draft |
| AUTH_FORBIDDEN | Authorization | Action not permitted | Show access-denied state |
| RESOURCE_NOT_FOUND | Resource | Resource unavailable/not found | Return to safe parent view |
| VALIDATION_INVALID_ARGUMENT | Validation | Input failed validation | Show field-level guidance |
| VALIDATION_INVALID_STATE | Validation | Transition not allowed | Refresh state and explain |
| CONFLICT_REVISION_MISMATCH | Conflict | Expected revision is stale | Open conflict resolution |
| CONFLICT_DOMAIN_RULE | Conflict | Domain invariant prevents operation | Explain constraint |
| SYNC_RETRYABLE_FAILURE | Sync | Temporary delivery failure | Queue/retry according to policy |
| SYNC_IDEMPOTENCY_MISMATCH | Sync | Reused operation key with different payload | Stop retry and surface diagnostic |
| SYNC_ACCOUNT_CONTEXT_CHANGED | Sync | Pending operation belongs to another account | Quarantine; never upload under new account |
| CONTENT_NOT_PUBLISHABLE | Content | Required review gate not satisfied | Keep content unpublished |
| RATE_LIMITED | Platform | Request rate limit reached | Respect retry guidance |
| SERVER_INTERNAL | Server | Unexpected server failure | Safe retry if operation is idempotent |

These are proposed identifiers, not approved final codes.

## 3. Required metadata (proposed)

- Stable code.
- Safe message.
- Optional safe field errors.
- Request/correlation ID.
- Retryability classification.
- Optional retry-after duration.
- Revision metadata only when authorized to disclose.

## 4. Status mapping

The API contract defines broad HTTP semantics. Final code-to-status mapping must be explicit, stable and tested. Do not return 200 with an error-shaped payload for failed operations.

## 5. Localization

User-facing messages are localized separately from stable codes. Error code names remain language-neutral.

## 6. Governance

Adding, deprecating or changing a code requires a versioned change record and cross-platform regression fixtures. Never repurpose an existing code for a different semantic meaning.

## 7. Approval boundary

This is a candidate registry for review; no server error handling or client behavior has been implemented.

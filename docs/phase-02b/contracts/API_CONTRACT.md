# API Contract — NASHIRA v2.0

**Status:** DESIGN DRAFT — OWNER REVIEW REQUIRED  
**Decision trace:** F1, F2, F3, F4, F7  
**Implementation:** Not authorized

## 1. Contract principles

- REST API, version prefix `/api/v1/`.
- JSON representation with explicit UTF-8.
- Shared domain contract is authoritative for Android and Web.
- Authentication identifies an account; authorization is checked for each protected resource and operation.
- Workspace scope must be explicit where a resource is workspace-owned.
- Client-supplied IDs never grant access.
- API and domain errors use the central error registry.
- Mutations use revision preconditions where concurrent edits are possible.

## 2. Request conventions (proposed)

- HTTP method and resource path express the operation.
- `Authorization` carries the authenticated session credential through the approved provider adapter.
- `Content-Type: application/json` for JSON request bodies.
- `Accept: application/json`.
- `If-Match` carries the revision/ETag expected by the client for revision-guarded mutations.
- A client-generated operation/idempotency identifier is required for retryable mutation operations as defined by the sync contract.

Exact header names for idempotency, tracing and provider session transport remain to be ratified in the detailed implementation contract.

## 3. Response envelope (proposed shape)

Success:
```json
{
  "data": {},
  "meta": {
    "requestId": "opaque-request-id",
    "schemaVersion": "1"
  }
}
```

Error:
```json
{
  "error": {
    "code": "STABLE_ERROR_CODE",
    "message": "Safe user-facing summary",
    "details": {}
  },
  "meta": {
    "requestId": "opaque-request-id",
    "schemaVersion": "1"
  }
}
```

These are conceptual envelope examples, not final wire schemas. Field requiredness, nullability, pagination and error detail constraints must be frozen in the cross-platform contract before implementation.

## 4. HTTP semantics

Use standard HTTP status semantics consistently:
- 200/201 for successful reads/creation where appropriate.
- 202 only for explicitly asynchronous accepted work.
- 204 only when no response body is intended.
- 400 for malformed request.
- 401 for unauthenticated/expired identity.
- 403 for authenticated but unauthorized access.
- 404 where resource absence or disclosure policy requires not-found behavior.
- 409 for domain conflict.
- 412 for failed revision precondition.
- 422 for semantically invalid input where adopted consistently.
- 429 for rate limiting.
- 5xx for server-side failures.

The final status-to-error-code mapping belongs in the error registry.

## 5. Concurrency and retries

- Mutations to revisioned resources require an expected revision via ETag/If-Match.
- Stale revision returns a conflict/precondition error with safe current revision metadata where disclosure is authorized.
- Retryable mutations must be idempotent.
- A retry must not duplicate an assignment, rotation advancement, invitation or event.
- Conflict resolution is domain-specific; schedules, assignments and rotation require explicit human resolution.

## 6. Authorization

- Personal resources require authenticated owner identity.
- Community resources require active membership and permission for the action.
- Platform authority is separate from workspace authority.
- Pending workspace request is not membership.
- Platform Admin's initial Owner assignment does not grant implicit access to community content.
- Authorization failures must not reveal protected payloads.

## 7. Versioning

API path uses `/api/v1/`. Schema and event versions evolve separately. Breaking changes require a new compatibility strategy; do not infer schema version solely from API path.

## 8. Open items

- Final envelope fields and pagination convention.
- Exact idempotency header and retention semantics.
- Authentication transport and session renewal.
- Error status/code mapping.
- Rate-limit policy.
- Request tracing and audit metadata.
- Batch endpoints and partial failure semantics.

## 9. Approval boundary

This is a draft contract, not an API implementation or production endpoint authorization.

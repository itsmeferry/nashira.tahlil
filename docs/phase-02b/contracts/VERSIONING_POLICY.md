# API, Schema and Event Versioning Policy — NASHIRA v2.0

**Status:** DESIGN DRAFT — OWNER REVIEW REQUIRED  
**Decision trace:** F7  
**Implementation:** Not authorized

## 1. Independent version dimensions

NASHIRA uses separate version dimensions:
- API route version: `/api/v1/`.
- Domain/data schema version.
- Domain event schema version.
- Content corpus version.
- Local database schema version per platform.
- Application release version.

These versions serve different compatibility purposes and must not be conflated.

## 2. API compatibility

- Breaking API changes require a new API major path or an explicitly approved compatibility strategy.
- Additive fields may be compatible only when clients tolerate unknown fields and server behavior remains stable.
- Removing or changing field meaning is breaking.
- Deprecation requires notice, migration path and support window policy.
- No deprecation duration is selected in this draft.

## 3. Schema evolution

- Schema changes require migration notes and compatibility analysis.
- Required-field additions need a safe default/backfill or coordinated version transition.
- Enum additions require defined unknown-value behavior.
- Field renames are breaking unless an explicit dual-read/write transition is approved.
- Old local records must remain readable or be migrated through tested version steps.

## 4. Event evolution

- Event type and event schema version are explicit.
- Consumers must reject or safely quarantine unsupported event versions.
- Replay behavior must remain deterministic under the supported schema.
- Event payload changes must not weaken authorization or privacy.

## 5. Content versioning

Religious content has its own content version and review/publication state. A content version being technically compatible does not mean it has passed editorial review.

## 6. Release governance

Every version change records:
- Reason and scope.
- Compatibility impact.
- Migration strategy.
- Rollback/recovery approach.
- Affected Android/Web clients.
- Tests/fixtures.
- Owner approval where product behavior or data compatibility changes.

## 7. Open decisions

Version format, compatibility windows, supported client matrix, local migration retention and deprecation durations remain open.

## 8. Approval boundary

This is a versioning policy draft. It does not authorize API deployment, schema migration or release.

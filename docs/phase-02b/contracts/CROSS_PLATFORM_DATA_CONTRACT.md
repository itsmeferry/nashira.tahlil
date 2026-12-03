# Cross-Platform Data Contract — NASHIRA v2.0

**Status:** DESIGN DRAFT — OWNER REVIEW REQUIRED  
**Decision trace:** F1, F6, F7  
**Platforms:** Kotlin/Android and TypeScript/Web  
**Implementation:** Not authorized

## 1. Contract authority

A versioned, provider-neutral domain contract is the source of truth. TypeScript interfaces and Kotlin data classes are client representations of that contract; neither client implementation may independently redefine business semantics.

## 2. Contract artefacts

The approved design calls for:
- Canonical domain model catalogue.
- JSON Schema or equivalent machine-readable schema where suitable.
- Canonical enum/value registry.
- Shared validation rule catalogue.
- Golden JSON fixtures.
- Error code registry.
- Domain event schema catalogue.
- API request/response envelope.
- Compatibility and migration policy.

The exact schema technology is not yet selected.

## 3. Required parity dimensions

Every contract field must match across TypeScript and Kotlin for:
- Wire name.
- Primitive/object/collection type.
- Nullability and omission behavior.
- Default behavior.
- Enum wire values.
- Validation constraints.
- Timestamp and timezone semantics.
- Identifier semantics.
- Ownership/privacy classification.
- Revision/concurrency semantics.
- Serialization and unknown-field handling.

## 4. Serialization rules to define

- JSON property naming convention.
- UTC timestamp representation and precision.
- Date-only vs instant vs local date-time distinction.
- Decimal/number precision.
- Null vs absent field meaning.
- Unknown enum and unknown field handling.
- Stable collection ordering.
- Unicode and Arabic text preservation.
- Schema version compatibility.

These rules are requirements for the detailed contract, not yet final selections.

## 5. Golden fixture workflow

For each model:
1. Author canonical valid and invalid JSON fixtures.
2. Validate fixtures against the canonical schema.
3. Deserialize in TypeScript and Kotlin.
4. Serialize back and compare semantic equivalence.
5. Test null, omitted, unknown and boundary values.
6. Run regression tests when schema changes.

## 6. Compatibility

API version, data schema version and event schema version are independent dimensions. A client must either support a schema version or fail safely with a clear compatibility error; it must not silently discard fields that affect domain invariants.

## 7. Security

Fixtures must use synthetic data only. Never include access tokens, personal secrets, real member data or private religious progress data in public test fixtures.

## 8. Acceptance criteria

No platform integration before:
- Domain model catalogue approved.
- Required field/nullability/validation semantics frozen.
- Golden fixtures pass in both languages.
- Unknown-value behavior defined.
- API and event versioning rules documented.
- Contract test strategy reviewed.

## 9. Approval boundary

No Kotlin model, TypeScript model, schema package, generated code or contract test code is authorized by this document.

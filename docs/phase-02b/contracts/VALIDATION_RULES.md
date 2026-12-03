# Domain Validation Rules — NASHIRA v2.0

**Status:** DESIGN DRAFT — OWNER REVIEW REQUIRED  
**Decision trace:** F1, F6, F8  
**Implementation:** Not authorized

## 1. Validation layers

- Input validation: shape, required fields, format, bounds and allowed values.
- Domain validation: invariants and permitted state transitions.
- Authorization validation: actor, ownership, membership and permission.
- Concurrency validation: expected revision and operation identity.
- Content validation: source, version, human review and publication gate.

A client may provide early feedback, but server-side validation and authorization remain authoritative for shared data.

## 2. Cross-platform requirements

Every rule must specify:
- Stable rule ID.
- Target model/field or transition.
- Preconditions.
- Failure code.
- User-safe explanation.
- Whether validation is client-side, server-side or both.
- Deterministic test fixtures.

TypeScript and Kotlin must produce equivalent accept/reject outcomes for the same contract fixtures.

## 3. Domain invariant groups

### Identity/workspace
- Account identity is distinct from membership.
- Personal workspace is private to its owner.
- Community access requires active membership and permission.
- Pending request/invitation does not grant access.
- Platform role does not imply workspace content access.

### Schedules and assignments
- Assignment references a valid schedule and eligible member.
- Manual confirmation is required for final assignment.
- Concurrent edits use revision checks.
- Conflicts are not silently overwritten.

### Rotation
- Recommendation and confirmed advancement are separate concepts.
- Queue mutation must be idempotent.
- Skips/overrides require explicit reason/audit policy before implementation.
- Exact advancement rules remain open.

### Content
- Source and version metadata must be present.
- Human review is required before Verified/Published.
- Arabic, harakat, transliteration, translation and sequence have separate validation dimensions.
- Local customary content is distinguished from Quranic text and established prayers.

### Notifications
- Notification open/read state is separate from domain authorization.
- Opening detail marks it read per approved UX.
- Navigation target is re-authorized at open time.
- Push delivery requires opt-in.

## 4. Validation timing

- Validate at input boundary.
- Validate domain invariants before accepting mutation.
- Revalidate authorization server-side at execution.
- Revalidate revision before commit.
- Revalidate content publication gate at release.

## 5. Open decisions

Exact field constraints, rotation rules, time zone handling, recurring schedule semantics, retention constraints and content editorial roles require Owner review.

## 6. Approval boundary

This document describes validation requirements, not executable validation code or deployed policy.

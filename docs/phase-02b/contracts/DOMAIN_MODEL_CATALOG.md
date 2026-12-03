# Domain Model Catalogue — NASHIRA v2.0

**Status:** CONCEPTUAL CATALOGUE — OWNER REVIEW REQUIRED  
**Decision trace:** F1, F6  
**Implementation:** Not authorized

## 1. Purpose

Define the shared domain vocabulary for Android and Web. This catalogue is provider-neutral and does not define physical database tables or executable ORM entities.

## 2. Identity and workspace concepts

| Concept | Meaning | Key invariants |
|---|---|---|
| Account | Global authenticated identity | Identity is not workspace membership |
| Personal Workspace | Private workspace for one account | Exactly one per account is the target invariant |
| Community Workspace | Shared operational scope | Access requires active membership and permission |
| Workspace Membership | Relationship between account and workspace | Scoped role and lifecycle state |
| Workspace Invitation | Invitation to request/join a workspace | Invitation does not itself imply active membership |
| Workspace Request | Request for community creation | Approval and Owner assignment are separate |
| Platform Authority | Platform-level approval/administration | Not a workspace role; no implicit content access |

## 3. Community operational concepts

| Concept | Meaning | Open contract questions |
|---|---|---|
| Member Profile | Workspace-visible member representation | Field visibility and privacy |
| Officer Eligibility | Member eligible for tahlil role(s) | Multiple roles and eligibility rules |
| Schedule/Event | Planned community activity | Lifecycle, timezone and recurrence |
| Assignment | Person assigned to a role for an event | Snapshot and reassignment semantics |
| Rotation Queue | Ordered/assisted candidate sequence | Advancement, skip and override rules |
| Activity Record | Workspace audit/activity item | Retention and immutable fields |

## 4. Personal concepts

| Concept | Meaning | Open contract questions |
|---|---|---|
| Reading Bookmark | User-saved content reference | Content version behavior |
| Reading Progress | User's position/completion state | Device/account merge rules |
| Reading Preference | User's display/audio preferences | Account-level vs device override |
| Prayer Preference | Prayer calculation/location/reminder settings | Cross-device sync policy unresolved |
| Notification Preference | Category-level notification settings | Critical security notice behavior |

## 5. Content concepts

| Concept | Meaning | Required traceability |
|---|---|---|
| Content Item | A reading section or passage | Stable identity and version |
| Content Source | Source/edition/reference | Publisher/source metadata |
| Content Review | Human validation record | Reviewer, date, outcome |
| Content Publication | Approved release of content | Publication version and status |

## 6. Shared contract conventions (proposed)

- IDs are opaque identifiers; clients must not infer ownership from ID format.
- Timestamps use a documented UTC representation; user-facing local time is derived using an explicit timezone.
- Nullable fields distinguish unknown/not supplied from empty values.
- Enums have stable wire values and unknown-value handling.
- Collections define stable ordering where order is meaningful.
- Domain records carry explicit ownership/scope semantics.
- Mutable records carry revision metadata where concurrency applies.
- Deletion semantics distinguish active, tombstoned and purged states where applicable.

Exact field names, ID format, timestamp serialization and enum values are intentionally not frozen here.

## 7. Contract completion gate

For every model, specify field name, type, nullability, validation, ownership, mutability, revision behavior, serialization, privacy classification and versioning. Produce matching TypeScript/Kotlin fixtures and contract tests before platform integration.

## 8. Approval boundary

This catalogue is a vocabulary and design checklist, not a final schema, migration or ORM implementation.

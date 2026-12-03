# Domain Event Catalogue — NASHIRA v2.0

**Status:** DESIGN DRAFT — OWNER REVIEW REQUIRED  
**Decision trace:** F5, E3, E4, E7  
**Implementation:** Not authorized

## 1. Principles

- Events describe committed domain facts, not UI gestures.
- Events are emitted through a Transactional Outbox.
- Event publication follows durable domain mutation.
- Consumers must tolerate duplicate and delayed delivery.
- Event identity and aggregate revision support idempotent processing and ordering.
- Events must not contain unnecessary personal or religious reading content.
- Authorization is checked before the originating command is accepted.

## 2. Candidate event families

| Event family | Candidate event names | Notes |
|---|---|---|
| Workspace request | RequestSubmitted, RequestApproved, RequestRejected | Approval does not itself grant membership |
| Workspace lifecycle | WorkspaceOwnerAssigned, WorkspaceActivated, WorkspaceSuspended | Owner assignment and activation are separate |
| Membership | InvitationIssued, InvitationAccepted, MembershipActivated, MembershipSuspended, MembershipRemoved | Invitation and membership are separate |
| Member/Officer | MemberProfileUpdated, OfficerEligibilityChanged | Respect workspace permissions |
| Schedule | ScheduleCreated, ScheduleUpdated, ScheduleCancelled | Revisioned; concurrent edits may conflict |
| Assignment | AssignmentCreated, AssignmentChanged, AssignmentRemoved | Manual human confirmation |
| Rotation | RotationRecommendationGenerated, RotationAdvanced, RotationOverridden | Recommendation is not a confirmed advancement |
| Reading personal state | BookmarkChanged, ReadingProgressChanged | Account-owned |
| Content | ContentVersionPublished, ContentVersionSuperseded | Publication requires human review gate |
| Notifications | NotificationCreated, NotificationRead, NotificationArchived | Notification record is not domain authorization |

Names above are candidate vocabulary only; final event names and payloads require contract review.

## 3. Event envelope (conceptual)

Candidate fields:
- event ID.
- event type.
- event schema version.
- aggregate type and ID.
- aggregate revision.
- occurred-at timestamp.
- actor reference where lawful/needed.
- workspace scope where applicable.
- correlation/causation reference.
- minimal event payload.

Exact field names and mandatory fields remain open.

## 4. Delivery guarantees

- Outbox record is committed atomically with the domain change.
- Publisher may deliver at least once.
- Consumers deduplicate by event ID or stable idempotency key.
- Consumer effects are idempotent.
- Aggregate revision supports stale/out-of-order detection.
- Retry and dead-letter/recovery behavior must be documented before implementation.
- Events are not a substitute for authoritative reads or authorization.

## 5. Privacy and access

- Do not broadcast personal workspace data to community subscribers.
- Membership revocation must stop future protected event delivery and invalidate cached access as defined by the authorization design.
- Event payloads should contain references and minimal changed facts rather than full sensitive records.
- Audit retention and deletion exceptions remain policy decisions.

## 6. Open decisions

Event names, payload schemas, ordering scope, retention, replay permissions, dead-letter process and subscriber authorization are not yet approved.

## 7. Approval boundary

This is a conceptual event catalogue. No event publisher, queue, trigger, database or subscription has been created.

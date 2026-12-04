# Data Ownership & Classification — NASHIRA v2.0

**Status:** PROPOSED CLASSIFICATION — OWNER REVIEW REQUIRED  
**Decision trace:** ADR-02B-001, E7, UX-09  
**Implementation:** Not authorized

## 1. Purpose

Provide a reviewable classification proposal for data ownership, privacy, synchronization and access. This document does not approve the detailed D1–D7 proposals or exact retention periods.

## 2. Approved high-level constraints

- Personal Workspace data is private to its owner by default.
- Community operational data is owned by the Community Workspace.
- Membership does not grant blanket access to personal data.
- Platform role does not grant implicit access to workspace content.
- Authorization is server-authoritative.
- Specific personal data sharing requires an explicitly designed and approved mechanism.

## 3. Proposed classification matrix

| Data category | Proposed owner | Default visibility | Sync proposal | Approval status |
|---|---|---|---|---|
| Account identity/profile | Account | Private; selected display fields may be exposed by explicit profile policy | Account-level | Ownership detail proposed |
| Theme/language/reading preferences | Account or device override | Private | Account sync with device override | Proposed |
| Bookmarks/reading progress | Account | Private | Account sync | Proposed |
| Prayer location/reminder configuration | Device by default | Private | Cross-device sync undecided | Proposed |
| Community profile | Community Workspace | Authorized members | Workspace sync | High-level workspace ownership approved |
| Members/officers | Community Workspace | Permission-scoped | Workspace sync | High-level ownership approved; fields/permissions proposed |
| Schedules/assignments/rotation | Community Workspace | Permission-scoped | Revisioned workspace sync | High-level ownership approved; exact semantics proposed |
| Activity/audit records | Workspace or platform authority according to event | Restricted | Append-oriented | Proposed |
| Workspace requests/approval history | Platform-managed | Restricted to authorized platform actors and requester-safe fields | Platform-managed | Proposed |
| Religious content catalogue | Publisher/system | Read-only published content | Versioned distribution | Governance principle approved; ownership implementation proposed |
| Notification delivery token/state | Device/platform | Private | Device-bound; no assumed cross-device transfer | Proposed |

## 4. Data minimization

- Collect only fields needed for a documented product purpose.
- Do not expose private profile fields to workspace members by default.
- Avoid sensitive payloads in audit logs and notifications.
- Keep device permission state distinct from account preference.
- Do not use notification content as an authorization mechanism.

## 5. Retention and deletion

Exact durations are intentionally unspecified. A future policy must define:
- Retention purpose and legal/business basis per category.
- User-visible deletion behavior.
- Soft delete vs archive vs tombstone vs purge.
- Backup retention and restore behavior.
- Workspace closure and account deletion interactions.
- Audit/security record exceptions.
- Data export and portability.

## 6. Account deletion safeguards

The UX baseline calls for an account-deletion request and a guardrail where Owner responsibility must be resolved. Exact workflow, succession, retention and purge behavior remain proposals until separately approved.

## 7. Owner review checklist

- Confirm or amend each owner/category.
- Decide whether prayer settings sync across devices.
- Define profile visibility for Community Workspace.
- Define activity/audit ownership and retention.
- Approve or reject D1–D7 proposals individually.
- Define exact retention and deletion behavior before implementation.

## 8. Approval boundary

This is a proposal for Owner review, not a final privacy policy, schema, retention schedule or data migration authorization.

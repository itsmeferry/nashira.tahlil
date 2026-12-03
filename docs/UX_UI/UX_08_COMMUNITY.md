# UX-08 — Community Workspace

**Status:** APPROVED BASELINE  
**Owner decision:** 2026-12-03  
**Scope:** Community Workspace UX on Android and Web  
**Authorization:** Documentation/design only

## 1. Purpose

Community Workspace supports community/RT coordination: members, officers, events, assignments, rotation and activity history. All surfaces are permission-aware. Workspace membership does not expose Personal Workspace data.

## 2. Approved Owner decisions

| Area | Approved decision |
|---|---|
| Workspace Selector | Dedicated selector at the top of Community page |
| Member Management | Member list with status tabs |
| Schedule | Calendar + event list |
| Assignment | Manual assignment with member recommendations |
| Rotation | Assisted rotation: system recommends; Admin confirms |
| Invitation authority | Owner, Admin and Moderator |

## 3. Information architecture

Community destination contains:
- Workspace selector.
- Community dashboard.
- Members.
- Officers.
- Schedules.
- Assignments.
- Rotation.
- Activity history.
- Workspace settings (permission-gated).

Workspace selector offers Personal Workspace and all accessible Community Workspaces. Switching workspace does not transfer or change data ownership. Users only see workspaces where access is granted.

## 4. Community dashboard

Show:
- Active workspace identity.
- Member and officer summaries where permitted.
- Next scheduled event.
- Upcoming officer assignments.
- Recent workspace activity.
- Contextual quick actions only when authorized.

All demo values must be labelled as preview data. No fabricated member, schedule or activity data may be represented as real.

## 5. Member management

Use a searchable member list with status tabs. Membership states include Invited, Pending, Active, Suspended, Removed, Declined and Expired.

Invitation, membership activation and role assignment are separate operations. Owner/Admin may invite members. Moderator may invite members, as approved in Phase 02B.4-C2 Option B. Member and Read-only roles do not receive invitation authority from this decision. Member removal/suspension and role changes require explicit permission and audit records.

## 6. Officers

The officer registry identifies members eligible for one or more tahlil roles. Eligibility does not itself assign a person to an event. Actual assignments are managed in the event context. Historical assignment snapshots remain stable when the roster changes.

## 7. Schedule management

Provide both calendar and list views over the same schedule data. Schedule details include title, local date/time, location, notes, status and assignments. Proposed statuses: Draft, Scheduled, Ongoing, Completed, Cancelled. Status vocabulary and lifecycle require cross-reference to domain contract before implementation.

## 8. Assignment management

Assignment is manual. The UI may recommend eligible members based on availability and rotation context, but an authorized human selects and confirms each assignment. Display conflicts and missing assignments clearly. Changes after publication are auditable. No automatic assignment is authorized by this decision.

## 9. Assisted rotation

The system proposes the next eligible member using a transparent queue. Admin reviews and confirms. The system must explain skips, unavailable members and overrides. Rotation must not silently advance on cancelled events or conflicts. Detailed rotation advancement edge cases remain open governance decisions.

## 10. Role-aware interface

Current role vocabulary: Community Owner, Admin, Moderator, Member, Read-only. Platform Super Admin and Platform Admin are separate platform-level roles, not community roles. Exact permission granularity remains governed by the approved decision register and unresolved proposals.

The approved authority rules:
- Platform Super Admin approves/rejects Community Workspace creation requests.
- Platform Admin manually assigns the initial Owner.
- Requester does not automatically become Owner.
- Approval alone does not grant workspace access; Owner assignment and activation are required.
- Platform Admin assignment does not grant implicit access to community content.
- Only active membership and authorized permissions allow community data access.

## 11. Workspace request lifecycle

Conceptual lifecycle: Draft → Pending Review → Under Review → Approved/Rejected → Owner Assignment Pending → Ready for Activation → Active. No provisioning state is introduced because provisioning is not authorized. A request does not grant membership or content access.

## 12. Global states and accessibility

Support loading, empty, offline, access denied, suspended workspace, failed sync and conflict states. Access denied must not be disguised as an empty list. Provide accessible status labels, keyboard support on Web and adaptive Material 3 behavior on Android.

## 13. Open proposals not approved by UX-08

Do not assume approval for:
- Candidate Owner consent rules.
- Invitation expiry duration.
- Full ownership transfer/recovery workflow.
- Workspace closure, archive and deletion retention details.
- Full role/permission matrix beyond recorded decisions.
- Exact member removal and appeal lifecycle.

## 14. Approval boundary

UX-08 is approved as a design baseline. It does not authorize backend provisioning, database/schema creation, authentication implementation, application code, or workspace activation.

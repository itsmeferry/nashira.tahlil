# UX-10 — Notification Center

**Status:** APPROVED BASELINE  
**Owner decision:** 2026-12-03  
**Scope:** Personal, community and system notifications

## 1. Purpose and principles

Notification Center is the unified inbox for worship, reading, community, schedule, assignment, synchronization and account-security notices. Notifications must be relevant, permission-aware, actionable and privacy-safe.

## 2. Approved Owner decisions

| ID | Decision | Approved baseline |
|---|---|---|
| UX-10A | Notification presentation | Filter by category |
| UX-10B | Retention | Policy-based retention per category |
| UX-10C | Push notification | Enabled only after user opt-in |
| UX-10D | Read behavior | Opening notification detail marks it read |

Critical security notices are handled separately from ordinary notification preferences.

## 3. Categories and ownership

| Category | Examples | Scope |
|---|---|---|
| Worship | Prayer reminder | Personal |
| Reading | Continue reading reminder | Personal |
| Community | Workspace invitation | Workspace |
| Schedule | Event schedule changed | Workspace |
| Assignment | Officer/assignment changed | Workspace |
| Sync | Sync failed or conflict | System/personal context |
| Security | Account/session security notice | System |

Community notifications are delivered only to eligible active members with the relevant permission/relationship. Notification content must not disclose workspace data after access has been revoked.

## 4. Notification item

Each item should provide category, icon, title, concise message, timestamp, read state and navigation target. The navigation target must be validated at open time; notification existence is not an authorization grant.

## 5. Filters and interactions

- Category filters.
- All / Unread views.
- Open detail.
- Mark one as read.
- Mark all as read.
- Archive.
- Open notification preferences.
- Navigate to the related screen when still authorized.

Opening the detail marks it read. Archiving or deleting a notification must not delete its underlying domain record. Invitation notifications open the invitation detail; tapping does not automatically accept membership.

## 6. Retention and deduplication

Retention is defined by policy per category; exact durations are not yet selected. Retention policy must consider legal/security needs and data minimization. Delivery/retry must be idempotent and deduplicated using stable notification identity. Expired notifications may remain visible as expired metadata if policy allows.

## 7. Push and permissions

Push notification is opt-in. Explain the value before requesting OS permission, and respect denied/revoked permissions. In-app notification history and push delivery are separate capabilities. Critical security notices must not be treated as promotional messages.

## 8. States

Support empty, all-read, expired, offline/local-only, loading, load failure/retry, target unavailable and access denied. Access denial must not expose hidden workspace content.

## 9. Privacy and accessibility

Use clear category labels and accessible read-state indicators; do not rely on color alone. Avoid sensitive content in lock-screen previews unless the user has chosen an appropriate privacy setting. Respect Android and browser notification behavior.

## 10. Approval boundary

UX-10A through UX-10D were approved as recommended. Exact retention durations, notification delivery provider, push token lifecycle and implementation remain undecided/not authorized.

# UX-11 — Global UI States

**Status:** APPROVED BASELINE  
**Owner decision:** 2026-12-03  
**Scope:** Shared Android/Web interaction states

## 1. Purpose

Define consistent visual and interaction behavior for loading, empty, offline, error, access-denied, conflict and success conditions across all NASHIRA modules.

## 2. Approved Owner decisions

| ID | Decision | Approved baseline |
|---|---|---|
| UX-11A | Offline | Show available cached/local data and explicit offline status |
| UX-11B | Error | Inline error with contextual retry |
| UX-11C | Data conflict | Manual conflict resolution |
| UX-11D | Success feedback | Snackbar for simple actions; dialog for consequential actions |

## 3. Loading

Use skeletons for structured content, progress indicators for operations and stable layout placeholders. Avoid blank screens and avoid blocking unrelated areas during a local operation.

## 4. Empty

Empty states explain what is absent and offer a next action only when the user is authorized. Examples: no community, no members, no schedule, no bookmarks, no notifications and no search results. Do not use empty state to disguise authorization denial.

## 5. Offline

Show locally available data and a clear offline indicator. Do not claim that cloud data is current or synchronized. Queue only operations that are safe under the approved sync protocol. Server-authorized actions must await server validation. Display pending state where relevant.

## 6. Error taxonomy

Distinguish:
- Network error.
- Authentication error.
- Authorization error.
- Validation error.
- Server error.
- Data conflict.
- Resource not found.
- Unknown/recoverable error.

Use plain-language messages and contextual retry. Technical diagnostics belong in authorized logs, not in user-facing copy. Do not expose credentials, private payloads or server internals.

## 7. Access denied

Show an explicit access-denied state. Do not reveal protected resource details or imply the resource is empty. Server authorization remains authoritative; hiding a UI control is not a security boundary.

## 8. Conflict resolution

Schedules, assignments and rotation conflicts require manual resolution with enough context to compare local and server revisions. No silent Last Write Wins for these domains. Preserve unresolved state until an explicit resolution is confirmed and accepted by the server.

## 9. Success

Use snackbar for reversible/simple operations. Use confirmation dialog or equivalent explicit result for consequential operations such as destructive actions or important workflow transitions. Show success only after the operation reports success.

## 10. Shared component standards

- Snackbar.
- Dialog.
- Bottom Sheet.
- Inline message.
- Skeleton.
- Retry action.
- Offline banner.
- Access-denied message.
- Conflict resolver.
- Progress indicator.

## 11. Cross-platform consistency

Android uses native Jetpack Compose/Material 3 components. Web uses React components. Shared state semantics, labels, error categories and domain behavior must remain consistent while interaction patterns follow platform conventions.

## 12. Accessibility

Status must not rely on color alone. Provide readable text, semantic labels, keyboard access on Web, screen-reader descriptions and focus management for dialogs/sheets.

## 13. Approval boundary

UX-11A through UX-11D were approved. This is a design baseline only and does not authorize application implementation.

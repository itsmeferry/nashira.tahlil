# UX-09 — Account & Settings

**Status:** APPROVED BASELINE  
**Owner decision:** 2026-12-03  
**Scope:** Account, personal preferences, privacy and settings

## 1. Purpose

Account & Settings is the personal control center for identity, security, reading preferences, bookmarks, reading history, synchronization, appearance, language, notifications, privacy and help.

Personal settings remain account-owned/private by default and do not become visible to a Community Workspace merely because the user joins it.

## 2. Approved Owner decisions

| Area | Approved baseline |
|---|---|
| Profile | User may edit display name, photo and profile information; email changes use account-security flow |
| Theme | System Default initially; Light and Dark selectable |
| Language | Indonesian default; structure extensible to additional languages |
| Sync | Detailed sync status, queue, conflicts and history |
| Notifications | Category-based preferences |
| Privacy & Data | Data export and account-deletion request; resolve Owner responsibility before deletion |

## 3. Account information

Profile surface may show photo, display name, account email, optional phone/profile fields, account status and join date. Do not expose private profile details to community members by default. Workspace-visible identity must follow a separately defined visibility policy.

## 4. Account security

Core UX includes credential management, Google Sign-In, password recovery, secure session information and sign-out. Advanced security/compliance workflows remain Coming Soon/deferred; basic authentication, authorization, workspace isolation and secure session handling remain Core.

Authentication identity is separate from workspace role and membership.

## 5. Reading preferences

Integrate with UX-05:
- Arabic visibility and independent size.
- Latin visibility and independent size.
- Translation visibility and independent size.
- Audio preferences.
- Fullscreen/reading presentation preferences.

Preferences are personal-owned and synchronize across devices according to the approved sync model.

## 6. Bookmarks and history

Provide saved reading items, last-read position, reading history and personal tahlil progress. Personal reading progress is distinct from community task assignment or event completion.

## 7. Synchronization

Show states: Synced, Syncing, Pending, Offline, Failed and Conflict Detected. Where appropriate show local availability, queued operations, unresolved conflicts and last successful sync. Never claim sync success before server confirmation. Conflicts in schedules, assignments and rotation use explicit resolution, not silent Last Write Wins.

Illustrative values must be labelled as demo data.

## 8. Appearance and language

Theme choices: System Default, Light and Dark. Indonesian is the default language; the design is extensible for additional languages. Dynamic Color is optional with the fixed NASHIRA brand palette as fallback.

## 9. Notification preferences

Preferences are grouped by category: worship reminders, reading reminders, community invitations, schedule changes, assignments, sync/system notices and security notices. Critical security notifications are handled separately from ordinary preference toggles. Promotional notifications require consent.

## 10. Privacy and data

Provide clear information about personal vs workspace-owned data, sharing, export, account deletion requests and retention. Account deletion must not silently delete community-owned records. An account acting as Community Owner must resolve workspace responsibility before deletion proceeds.

Export, soft delete, archive and purge are distinct concepts. Exact retention periods remain undecided.

## 11. Help and about

Include FAQ, user guide, report a problem, privacy policy, terms, app version, developer/owner information and credits.

## 12. Approval boundary

UX-09A through UX-09F were accepted as baseline. This does not authorize implementation, provider setup, session infrastructure, data export service or account deletion execution.

# UX-01 — Information Architecture & Navigation

**Status:** APPROVED BASELINE  
**Owner decision:** 2026-12-03  
**Scope:** Android Native + Web

## Approved primary navigation

Five primary destinations:
1. **Beranda** — Home dashboard and quick access.
2. **Bacaan** — Quran, Yasin, Tahlil, Doa and reading library.
3. **Ibadah** — Prayer schedule, reminders and worship tools.
4. **Komunitas** — Community Workspace, members, officers, schedules, assignments and rotation.
5. **Akun** — Profile, preferences, bookmarks, sync, settings and help.

Community Workspace is a primary navigation destination (`nav`). Home is a compact dashboard (`dashboard`).

## Navigation behavior

- Phone: Material 3 Navigation Bar.
- Tablet: Navigation Rail.
- Foldable: adaptive single/dual-pane behavior according to available width and posture.
- Landscape: adaptive layout without hiding primary destinations.
- Desktop Web: sidebar/navigation rail with content region.

## Rules

- Preserve consistent destination names and domain meaning across Android and Web.
- Platform-native interaction patterns may differ.
- Workspace switching is handled inside the Community destination, not as a replacement for global navigation.
- Account and personal settings remain distinct from community administration.
- Do not introduce additional top-level destinations without Owner approval.

## Approval

Owner explicitly approved the five-destination model and the distinction between Community navigation and Home dashboard. Implementation is not authorized by this UX approval.

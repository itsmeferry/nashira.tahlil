# NASHIRA — Core Screen Layout Blueprint

**Status:** DRAFT — OWNER REVIEW REQUIRED  
**Priority:** P0 — UX/UI readiness  
**Source:** Approved UX-01–UX-11 and UX/UI Readiness Screen Inventory  
**Authorization:** Documentation/design only; no implementation.

This document describes layout hierarchy and interaction intent for the first set of high-visibility screens. It is not a pixel-perfect design, final visual asset pack, or implementation authorization.

## 1. Global visual direction

- Brand character: fresh, calm, modern, minimal and welcoming.
- Use NASHIRA Design System as the authoritative visual language.
- Nashira Green is the primary brand color; Samudra Blue, Zamrud Natural and Krem Hangat are supporting palette families only where semantic tokens permit.
- Roboto for interface and Latin text; Noto Naskh Arabic for Arabic reading.
- Material 3 behavior on Android; responsive, keyboard-accessible interaction on Web.
- Light and Dark themes must both be designed.
- Avoid excessive ornamental Islamic motifs; prioritize legibility and calm hierarchy.
- Exact color, typography, radius and elevation values must come from canonical design tokens, not invented in this document.

## 2. Shared application shell

### Phone
1. Top app bar: current page title; contextual action only when relevant.
2. Scrollable page content with consistent horizontal margins.
3. Five-destination bottom Navigation Bar: Beranda, Bacaan, Ibadah, Komunitas, Akun.
4. Bottom sheets for compact contextual selection where appropriate.
5. Dialogs reserved for consequential confirmation.

### Tablet / foldable
1. Navigation Rail or adaptive navigation according to available width.
2. Content region expands without stretching text to unreadable line lengths.
3. Reading and detail pages may use dual-pane only when it improves navigation and reading comfort.
4. Fold posture and available width determine single/dual-pane presentation.

### Desktop Web
1. Sidebar with five primary destinations.
2. Main content region with bounded reading width.
3. Optional contextual side panel for detail or secondary controls where useful.
4. Keyboard focus and visible focus indicators are mandatory.

## 3. Core screen layout descriptions

### HOME-01 — Beranda Dashboard

**Hierarchy**
1. Compact greeting / date context only when sourced reliably.
2. Continue Reading card with last-read title and real personal progress; if unavailable, show a clear empty prompt.
3. Quick Access grid for Quran, Yasin, Tahlil and Doa.
4. Prayer Schedule card with location context and verified calculation data; if unavailable, show setup/permission state, never sample prayer times as real.
5. My Community card with active workspace context; if none, show a neutral invitation to explore or request access.
6. Recent Activity only when actual activity exists.

**Interaction**
- Continue Reading opens the exact last-read item.
- Quick Access opens the corresponding library/category.
- Prayer Schedule opens WOR-02.
- My Community opens COM-01 or the selected workspace.
- No card should imply that a feature is active when it is Coming Soon.

**Empty / first-use**
- Keep the same information hierarchy, but replace unavailable data with concise empty states and permitted next actions.
- Label any sample preview explicitly as Data Demo.

### READ-01 — Bacaan Library

**Hierarchy**
1. Top app bar: Bacaan.
2. Search field.
3. Primary reading categories: Quran, Yasin, Tahlil, Doa.
4. Optional recently opened / bookmarked group when personal data exists.
5. Category-specific list with clear title and supporting metadata.

**Interaction**
- Search filters only accessible/available library content.
- Category selection opens its list/detail.
- Bookmark state is visibly indicated but not communicated by color alone.

### READ-02 — Reading Detail

**Hierarchy**
1. Top app bar with title and back navigation.
2. Compact reading metadata/source status where available.
3. Reading control row: visibility and typography controls for Arabic, Latin and translation.
4. Inline audio player with explicit Play/Pause.
5. Repeating reading sections in a calm, high-legibility surface:
   - Arabic text (RTL, Noto Naskh Arabic).
   - Latin transliteration (LTR, Roboto).
   - Indonesian translation (LTR, Roboto).
6. Bookmark and explicit progress/completion controls where applicable.

**Interaction**
- Arabic, Latin and translation visibility and size are independently adjustable.
- Audio begins only after user action and stops when leaving the page.
- Unavailable audio is labelled; do not show a fake playable control.
- Progress updates only from an explicit supported action, not merely scrolling.

**Responsive**
- Keep Arabic line length comfortable; avoid excessively wide text blocks on desktop.
- Preserve RTL shaping, harakat and mixed-script ordering.

### TAHL-01 / TAHL-02 — Tahlil Guide and Officer Modes

**Shared hierarchy**
1. Tahlil page title and mode selector.
2. Progress summary: completed / total only when real progress is available.
3. Ordered reading sequence or role-specific sequence.
4. Current section with Arabic, Latin and translation layers.
5. Explicit Mark Completed action.
6. Previous / Next navigation.

**Mode Panduan**
- Shows complete ordered guide.
- Manual navigation through the sequence.
- No role assignment or community administrative side effects.

**Mode Petugas**
- Shows four role choices: Pembawa Acara, Pembaca Yasin, Pembaca Tahlil, Pembaca Do'a.
- Displays the selected role's relevant sequence while retaining access to the full sequence.
- Personal role selection does not alter community assignment.

### WOR-01 / WOR-02 — Ibadah Hub and Prayer Schedule

**Ibadah Hub hierarchy**
1. Prayer Schedule entry card.
2. Prayer Reminder entry card.
3. Coming Soon cards for Tasbih, Qiblat and Kalender Islam.

**Prayer Schedule hierarchy**
1. Selected location and location-change action.
2. Current-day schedule sourced from an approved/reliable calculation provider.
3. Next prayer emphasis only when the schedule is valid.
4. Reminder shortcut.
5. Clear status for permission denied, manual location, unavailable calculation or offline.

Never populate this screen with invented prayer times.

### COM-01 / COM-03 — Community Landing and Dashboard

**Hierarchy**
1. Workspace selector at the top.
2. Active workspace identity and role label.
3. Summary cards for members/officers only if the viewer is authorized.
4. Next scheduled event.
5. Upcoming assignments.
6. Recent activity.
7. Contextual quick actions based on approved permission.

**No workspace**
- Explain Personal Workspace and Community Workspace distinction.
- Offer only authorized next steps.
- Do not imply an unapproved workspace request is active or provisioned.

**Demo mode**
- If sample workspace content is needed for visual review, place a persistent Data Demo / Preview label in the workspace context and on sample lists.

### COM-04 / COM-05 — Members and Invite Member

**Members hierarchy**
1. Workspace title and member count only if available.
2. Search.
3. Status tabs.
4. Member rows with display name, permitted role and membership status.
5. Invite action visible to Owner, Admin and Moderator according to C2 Option B.

**Invite flow**
1. Enter/select invitee identifier using the eventual approved invitation channel.
2. Validate input and explain invitation expiry: 7 calendar days (C3).
3. Confirm sending.
4. Show success only after confirmed operation; otherwise show retryable error.

The final invitation delivery mechanism and exact field format remain undecided. Do not hardcode an email-only or phone-only requirement in final UI until approved.

### ACC-01 — Account Overview

**Hierarchy**
1. Profile summary.
2. Appearance and language.
3. Reading preferences.
4. Sync Center.
5. Notification preferences.
6. Privacy & Data.
7. Help & About.
8. Sign out.

Keep personal controls separate from Community Workspace administration.

### NOT-01 — Notification Center

**Hierarchy**
1. Notification Center title.
2. All / Unread filter.
3. Category filter chips.
4. Notification list with icon, title, short message, timestamp and read state.
5. Empty state when no notifications exist.

Opening a notification detail marks it read. Opening the target must re-check current access; notification presence is not authorization.

## 4. Component behavior notes

- Cards are navigation surfaces only when their entire behavior is clear and accessible.
- Status must include text, not color alone.
- Destructive or consequential actions require confirmation.
- Snackbar is for simple/reversible feedback; dialog or equivalent is for consequential transitions.
- Loading skeletons preserve expected layout geometry.
- Empty states explain why content is absent and offer only permitted next steps.
- Access denied is explicit and must never look like an empty list.
- Offline indicators distinguish locally available data from server-confirmed state.

## 5. First UI review slice

Recommended first review slice, in this order:
1. Global app shell and navigation.
2. Beranda Dashboard.
3. Bacaan Library.
4. Reading Detail.
5. Tahlil Guide / Officer modes.
6. Ibadah Hub and Prayer Schedule states.
7. Community Landing / Dashboard.
8. Account Overview.

This is a visual-review order, not permission to implement. Owner approval is still required before any Gemini AI Studio work.

## 6. Owner review checklist

- [ ] Confirm global shell and five-destination navigation.
- [ ] Confirm Beranda hierarchy and card density.
- [ ] Confirm Bacaan category presentation.
- [ ] Confirm reading typography and Arabic/Latin/translation hierarchy.
- [ ] Confirm Tahlil mode selection and explicit progress controls.
- [ ] Confirm Ibadah and Coming Soon presentation.
- [ ] Confirm Community workspace context and role-aware action visibility.
- [ ] Confirm Account section hierarchy.
- [ ] Confirm Light/Dark visual direction.
- [ ] Confirm the first implementation slice and explicit implementation scope.

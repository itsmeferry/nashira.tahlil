# NASHIRA — UX/UI Readiness Screen Inventory

**Status:** DRAFT — OWNER REVIEW REQUIRED  
**Priority:** P0 — UI/UX readiness  
**Platforms:** Android Native (Kotlin/Jetpack Compose) and Web (React/TypeScript)  
**Authorization:** Documentation/design only. No source-code or Gemini AI Studio implementation is authorized.

## 1. Purpose and rules

This inventory translates the approved UX-01–UX-11 baseline into a screen-level planning map. It is a readiness draft, not a claim that screens have been implemented or visually audited.

- Five primary destinations remain fixed: Beranda, Bacaan, Ibadah, Komunitas, Akun.
- Android and Web share information architecture, content meaning, permission boundaries and UI-state semantics.
- Native interaction patterns may differ by platform.
- Any prototype/demo content must be visibly labelled **Data Demo** or **Preview**.
- No fabricated prayer times, members, schedules, reading progress, activity or sync results may be shown as real.
- Coming Soon features must not appear operational.

## 2. Screen inventory

### A. App entry and identity

| Screen ID | Screen | Purpose / key elements | Key states |
|---|---|---|---|
| APP-01 | Splash | NASHIRA identity, restrained brand motion, startup handoff | Loading, startup failure |
| APP-02 | Welcome | Product value proposition and continue action | Default |
| APP-03 | Onboarding — Bacaan | First onboarding message | Slide state |
| APP-04 | Onboarding — Ibadah | Second onboarding message | Slide state |
| APP-05 | Onboarding — Komunitas | Third onboarding message | Slide state |
| APP-06 | Preference Setup | Initial reading and appearance preferences | Default, validation |
| APP-07 | Authentication | Email/password, Google Sign-In, recovery entry | Loading, validation, error |
| APP-08 | Password Recovery | Recovery request and confirmation | Loading, success, error |

### B. Primary navigation

| Screen ID | Screen | Purpose / key elements | Key states |
|---|---|---|---|
| HOME-01 | Beranda Dashboard | Continue Reading, Quick Access, Prayer Schedule, My Community, Recent Activity | First-time, populated, empty, offline, loading, error |
| READ-01 | Bacaan Library | Quran, Yasin, Tahlil, Doa and reading library categories | Default, search, empty, offline |
| WOR-01 | Ibadah Hub | Prayer Schedule, reminders and Coming Soon feature cards | Permission, loading, unavailable, offline |
| COM-01 | Community Landing | Workspace selector and selected workspace dashboard | No workspace, loading, access denied, offline |
| ACC-01 | Account Overview | Profile summary and settings entry points | Default, loading, error |

### C. Reading and Tahlil

| Screen ID | Screen | Purpose / key elements | Key states |
|---|---|---|---|
| READ-02 | Reading Detail | Arabic, Latin, translation; independent visibility/size controls; inline audio | Loading, content unavailable, offline, audio idle/playing/paused/unavailable |
| READ-03 | Reading Preferences | Arabic/Latin/translation visibility and typography preferences | Default, saved, error |
| READ-04 | Bookmarks | Saved reading items | Empty, populated, offline |
| READ-05 | Reading History / Continue | Last-read items and personal progress | Empty, populated, offline |
| TAHL-01 | Tahlil Guide Mode | Full ordered guide with manual navigation | Not started, in progress, completed |
| TAHL-02 | Tahlil Officer Mode | Role-specific sequence and access to full sequence | Role selected, no role selected |
| TAHL-03 | Tahlil Reading Step | Current section, Arabic/Latin/translation, explicit completion action | Loading, current, completed, offline |
| TAHL-04 | Tahlil Progress | Per-reading and overall personal progress | Empty, in progress, completed |

### D. Ibadah

| Screen ID | Screen | Purpose / key elements | Key states |
|---|---|---|---|
| WOR-02 | Prayer Schedule | Daily prayer times and selected location | Permission rationale, denied, manual location, loading, unavailable, offline |
| WOR-03 | Prayer Reminder Settings | Reminder preferences and OS permission context | Opt-in, disabled, permission denied |
| WOR-04 | Coming Soon Features | Tasbih, Qiblat and Islamic Calendar clearly marked Coming Soon | Coming Soon |

### E. Community Workspace

| Screen ID | Screen | Purpose / key elements | Key states |
|---|---|---|---|
| COM-02 | Workspace Selector | Personal Workspace and accessible Community Workspaces | Empty, loading, access changes |
| COM-03 | Community Dashboard | Workspace identity, permitted summaries, next event, assignments, activity | Empty, populated demo, offline, access denied |
| COM-04 | Member Management | Search, status tabs, member details and permitted actions | Empty, loading, error, access denied |
| COM-05 | Invite Member | Invite flow for Owner, Admin and Moderator per approved C2 | Validation, sending, success, expired, error |
| COM-06 | Member Detail | Member information and permitted role/status actions | Access denied, loading, default |
| COM-07 | Officer Registry | Eligible members and tahlil roles | Empty, populated, offline |
| COM-08 | Schedule Calendar | Calendar view over shared schedule data | Empty, populated, offline, conflict |
| COM-09 | Schedule List | List view over same schedule data | Empty, populated, offline, conflict |
| COM-10 | Schedule Detail | Event information, status and assignments | Draft, scheduled, ongoing, completed, cancelled |
| COM-11 | Assignment Management | Manual assignment with recommendations and explicit confirmation | Unassigned, assigned, conflict, permission denied |
| COM-12 | Rotation | Transparent queue, recommendation, Admin review and confirmation | Ready, recommendation, skipped member, conflict |
| COM-13 | Community Activity | Auditable workspace activity history | Empty, populated, offline |
| COM-14 | Workspace Settings | Permission-gated workspace settings | Read-only, editable, access denied |

Note: C1–C6 governance rules remain approved in their exact scope. C7 archive/retention/deletion remains Draft. Detailed permission granularity and several lifecycle edge cases remain Draft.

### F. Account, notifications and system

| Screen ID | Screen | Purpose / key elements | Key states |
|---|---|---|---|
| ACC-02 | Edit Profile | Display name, photo and optional profile information | Validation, saving, error |
| ACC-03 | Appearance | System Default, Light and Dark | Selected, saved |
| ACC-04 | Language | Indonesian default; extensible language selection | Selected, saved |
| ACC-05 | Reading Preferences | Personal reading controls | Default, saved |
| ACC-06 | Sync Center | Sync status, queue, conflicts and history | Synced, syncing, pending, offline, failed, conflict |
| ACC-07 | Notification Preferences | Category preferences and push opt-in | Permission denied, enabled, disabled |
| ACC-08 | Privacy & Data | Export and account-deletion request entry points | Loading, request status, error |
| ACC-09 | Help & About | FAQ, guide, report problem, legal links, version and credits | Default, loading |
| NOT-01 | Notification Center | All/Unread and category filters | Empty, all-read, offline, loading, error |
| NOT-02 | Notification Detail | Message, timestamp and permission-checked destination | Read/unread, expired, target unavailable, access denied |
| SYS-01 | Global Search | Search eligible reading and workspace content | Empty, results, offline, error |
| SYS-02 | Global Error / Retry | Contextual recoverable error pattern | Retry, persistent failure |
| SYS-03 | Access Denied | Explicit permission-denied explanation without leaking resource details | Default |
| SYS-04 | Conflict Resolver | Compare local/server revisions and explicitly resolve | Pending, resolved, failed |
| SYS-05 | Offline Indicator / Queue | Explain local-only status and pending operations | Offline, pending, sync failed |

## 3. Global navigation model

### Phone
Material 3 bottom Navigation Bar with five destinations. Keep labels visible and preserve current destination context.

### Tablet and foldable
Navigation Rail or adaptive navigation. Use a single-pane layout at constrained widths and dual-pane only when content density and posture support it.

### Desktop Web
Persistent sidebar/navigation rail plus a content region. Workspace-specific sub-navigation stays within Komunitas.

Do not add new top-level destinations without Owner approval.

## 4. Reusable component inventory

- App bar / top app bar.
- Bottom navigation bar, navigation rail and sidebar.
- Workspace selector.
- Section header and quick-action tile.
- Content card and list row.
- Search field and filter chips.
- Status chip with text label.
- Primary, secondary and text actions.
- Form field, password field and validation message.
- Arabic reading block, transliteration block and translation block.
- Reading typography controls.
- Inline audio player.
- Progress indicator and explicit completion control.
- Calendar/list switcher.
- Member row and role/status label.
- Snackbar, dialog, bottom sheet and inline message.
- Skeleton, empty state, offline banner and retry action.
- Access-denied panel and conflict resolver.

Exact token values must be sourced from the canonical shared design-token files; this inventory does not invent or replace token definitions.

## 5. Visual and interaction acceptance checklist

- [ ] Five primary destinations are consistent across Android and Web.
- [ ] Android navigation adapts to phone, tablet, foldable and landscape.
- [ ] Web navigation supports keyboard operation and responsive layouts.
- [ ] Light and Dark themes use semantic NASHIRA tokens with adequate contrast.
- [ ] Roboto and Noto Naskh Arabic render correctly.
- [ ] Arabic shaping, harakat, RTL and mixed-script alignment are verified.
- [ ] Reading controls independently affect Arabic, Latin and translation.
- [ ] Audio starts only after explicit user action and stops on leaving the reading page.
- [ ] Tahlil completion requires explicit action, not scrolling.
- [ ] Community actions reflect approved role boundaries; server authorization remains authoritative.
- [ ] Moderator invitation authority is reflected consistently with C2 Option B.
- [ ] Prayer schedule never displays fabricated times; permission and manual fallback are clear.
- [ ] Coming Soon features are visibly non-operational.
- [ ] Loading, empty, offline, error, access denied, conflict and success states are designed.
- [ ] Demo data is explicitly labelled and visually distinguishable.
- [ ] Accessibility: semantic labels, readable contrast, focus order, keyboard navigation and screen-reader behavior.
- [ ] Phone, tablet, foldable, landscape and desktop breakpoints are visually reviewed.

## 6. Open decisions intentionally deferred

- C7 archive, retention and permanent deletion.
- Detailed D1–D7 data ownership and retention policy.
- Exact retention durations.
- Detailed community role/permission matrix beyond approved rules.
- Final notification delivery provider and push-token lifecycle.
- Production backend provider and provisioning.
- Advanced security/compliance workflows.
- Final verified religious-content source and editorial approval.

## 7. Owner review gate

This inventory is a draft for review. The next UX/UI deliverable should include annotated wireframe descriptions or visual screen references, a traceability matrix from approved UX decisions to screen IDs, and a prioritized first implementation slice.

No UI implementation in Gemini AI Studio or source-code modification may begin until the Owner explicitly approves the implementation scope.

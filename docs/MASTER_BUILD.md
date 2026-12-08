# NASHIRA — Master Build Specification
**Product Blueprint · UI/UX · Architecture · Roadmap · Governance**

> Dokumen ini merupakan salinan penuh dan sumber kebenaran otoritatif (*single source of truth*) yang diselaraskan dari lampiran `public/assets/aistudio/MASTER_BUILD_c68b1cf6.md`.

| Metadata | Value |
|---|---|
| Application name | NASHIRA |
| Application ID | `id.nashira.tahlil.fsw` |
| Initial version | `0.0.1-beta` |
| Owner | `itsmefsw` |
| Owner profile | [itsmefsw](https://itsmefsw-portfolio.ai.studio/) |
| GitHub repository | https://github.com/itsmeferry/nashira.tahlil |
| Design authority | **NASHIRA Design System** (`OPEN-001 RESOLVED` — Option C; Owner retains final authority) |
| Supplementary visual reference | https://github.com/itsmeferry/WargaKITA-17 *(supplementary visual inspiration only)* |
| Target platforms | Android Native + Web/PWA |
| Initial product model | Single-device, no mandatory login, offline-first |
| Primary design direction | Android 17-inspired Material You / Material 3 |
| Initial release track | Beta |

> **Official Brand Tagline:** Your Tahlil Companion
>
> **Primary Indonesian Description:** Teman digital untuk menemani perjalanan ibadah sehari-hari—mulai dari tahlil, Yasin, shalawat, doa, hingga pengingat sholat dan beragam fitur islami dalam satu aplikasi.
>
> **Short Description:** Teman ibadah dalam satu aplikasi. Menemani setiap langkah, memudahkan setiap amalan.

![NASHIRA concept board](../public/assets/aistudio/nashira_concept_board_1316d1ac.png)

---

## 1. Product vision & Positioning

NASHIRA is an **Islamic Companion Application** (`Your Tahlil Companion`) designed for daily worship companionship—starting from role-based tahlil guidance (initially for RT 17 and adaptable for any community) and expanding cleanly across four product pillars:
- **A. Tahlil & Bacaan**: Surat Yasin, Tahlil, Shalawat *(product direction)*, Maulid *(product direction)*, Ratib *(product direction)*, and Doa.
- **B. Ibadah Harian**: Prayer time reminders, prayer schedules, and daily worship reminders *(product directions; not yet active in Phase 01)*.
- **C. Ruang Ilmu**: Islamic knowledge resources, amaliyah guides, and Islamic references *(product directions)*.
- **D. Personal & Tools**: Reading bookmarks, ayah markers, fasal markers, reading history, and personal preferences (reading scales, 4 Material You palettes, and language selector).

Its initial core workflow provides **role-based guidance**: a user chooses their assigned role (`mc`, `yasin`, `tahlil`, `doa`) and receives a clear, ordered reading or speaking guide.

### Product goals
1. Help each officer know exactly what to read or say.
2. Make the sequence of the gathering clear and easy to follow.
3. Prioritize readable Latin transliteration while retaining Arabic and Indonesian translation.
4. Work reliably without an internet connection.
5. Support routine scheduling, officer assignment, rotation, and history.
6. Provide a consistent experience across Android and Web.

### Non-goals for the initial release
- Mandatory account registration.
- Public social network or chat.
- Payments, donations, or fundraising.
- Unreviewed AI-generated religious text.
- Mandatory cloud backend or always-online operation.
- Multi-device real-time collaboration in the first release.

---

## 2. Users and roles

### Primary users
- Community/RT organizer.
- Pembawa Acara (MC).
- Pembaca Yasin.
- Pembaca Tahlil.
- Pembaca Doa.
- General participants who want to follow the reading.

### Four official officer categories

| Key | Role | Main responsibility |
|---|---|---|
| `mc` | Pembawa Acara | Opens, introduces, transitions between sections, and closes the event |
| `yasin` | Pembaca Yasin | Reads Surah Yasin |
| `tahlil` | Pembaca Tahlil | Leads the agreed tahlil sequence |
| `doa` | Pembaca Doa | Leads the closing prayers |

### Officer rotation rules
- Maintain a separate rotation queue for each role.
- Do not use one shared queue for all four roles.
- Support manual assignment and automatic next-in-line assignment.
- Allow an organizer to skip, replace, or temporarily deactivate an officer.
- Record the actual assigned person for each event.
- Do not silently rewrite historical assignments when the roster changes.
- Define and test behavior for duplicate names, inactive officers, skipped turns, and cancelled events.

---

## 3. Product principles

1. **Reading first:** the reading screen must minimize distraction.
2. **Latin prominent:** Latin transliteration is the primary reading layer.
3. **Arabic preserved:** show correct Arabic script and diacritics, with suitable shaping and font support.
4. **Translation available:** Indonesian translation is supplementary and configurable.
5. **Offline-first:** core reading, roster, schedules, and history must work offline.
6. **Simple operation:** large touch targets, clear labels, predictable navigation.
7. **Trustworthy content:** religious content must be sourced, reviewed, versioned, and auditable.
8. **Cross-platform consistency:** shared domain rules and content schema, platform-appropriate UI.
9. **No false completion:** tests/builds must only be reported as passed when actually run.
10. **Owner-controlled phases:** do not progress to a new phase without explicit Owner sign-off.

---

## 4. Information architecture

### Primary navigation
1. **Beranda** — dashboard and quick access.
2. **Jadwal** — calendar, event details, assignments, history entry point.
3. **Bacaan** — MC, Yasin, Tahlil, Doa.
4. **Petugas** — officer roster, rotation, manual assignment.
5. **Settings** — theme, language, reading preferences, backup/restore, about, help.

Mobile uses a bottom navigation bar. Wider layouts use a navigation rail or adaptive navigation drawer.

### Screen inventory

| ID | Screen | Main content/actions |
|---|---|---|
| SCR-001 | Splash | Brand mark, app name, initialization |
| SCR-002 | Onboarding 1 | Product purpose |
| SCR-003 | Onboarding 2 | Four officer roles |
| SCR-004 | Onboarding 3 | Offline readiness and start |
| SCR-005 | Dashboard | Next event, four role cards, continue reading, quick links |
| SCR-006 | Role selection | Choose MC/Yasin/Tahlil/Doa |
| SCR-007 | MC guide | Ordered script, stage labels, next/previous |
| SCR-008 | Yasin reader | 83 ayat, Arabic/Latin/translation, progress |
| SCR-009 | Tahlil reader | Configured sequence and reading controls |
| SCR-010 | Doa reader | Configured prayers and reading controls |
| SCR-011 | Reading preferences | Latin/Arabic/translation visibility and sizes |
| SCR-012 | Schedule calendar | Month/week/date navigation |
| SCR-013 | Create/edit event | Name, date, time, location, notes |
| SCR-014 | Event detail | Event summary and officer assignments |
| SCR-015 | Officer roster | List, search, add, edit, activate/deactivate |
| SCR-016 | Officer form | Name and role eligibility |
| SCR-017 | Rotation settings | Per-role order and rotation policy |
| SCR-018 | Manual assignment | Assign or replace officers for an event |
| SCR-019 | Activity history | Completed/cancelled events and assigned officers |
| SCR-020 | Bookmarks | Saved reading positions/items |
| SCR-021 | Theme settings | Four palettes and light/dark/system |
| SCR-022 | General settings | Reading preferences, language, audio |
| SCR-023 | Backup & restore | Export/import local data |
| SCR-024 | About | App identity, owner, version, credits |
| SCR-025 | Empty/error states | No schedule, no officers, missing content, storage errors |
| SCR-026 | First-run permissions | Only request permissions when needed |

### Dashboard content
- Greeting and product identity.
- Next scheduled event card.
- Four officer-role cards.
- Continue last reading.
- Quick access to schedule and officer management.
- Clear empty state if no event is scheduled.

### Reading experience
Every reading item should support:
- Section/ayah number and title.
- Arabic text, if applicable.
- Latin transliteration as the visually dominant layer.
- Indonesian translation.
- Previous/next navigation.
- Progress indicator.
- Bookmark and resume position.
- Full-screen reading mode.
- Adjustable text size and visibility.
- Optional audio in a later phase.

Never invent religious text to fill a screen. Use clearly marked mock data only in prototypes.

---

## 5. UI/UX design system

### Visual direction
Use Android 17-inspired Material You principles and Material 3 patterns:
- Dynamic color where supported.
- Rounded but restrained surfaces.
- Tonal elevation and clear hierarchy.
- Adaptive components.
- Accessible contrast.
- Responsive layouts.
- Large readable text and touch targets.
- Consistent iconography and spacing.

**Final Design Authority (`OPEN-001` — `RESOLVED`, Option C):**
1. **NASHIRA Design System** (`docs/DESIGN_SYSTEM.md`, `shared/design-tokens/tokens.json`) is the **primary and authoritative design reference**.
2. `WargaKITA-17` is a **supplementary visual reference only** and may provide optional inspiration for selected visual patterns.
3. NASHIRA is **not required to replicate WargaKITA-17's UI/UX**.
4. All future UI/UX decisions must prioritize NASHIRA's product requirements, accessibility, usability, and established design tokens, with the Owner (`itsmefsw`) retaining final design authority.

### Initial brand palette

| Token | Suggested value | Use |
|---|---|---|
| `nashira.primary` | `#176B55` | Primary actions and brand |
| `nashira.primaryDark` | `#104C3D` | Dark emphasis |
| `nashira.secondary` | `#54745B` | Secondary accents |
| `nashira.tertiary` | `#92704C` | Warm accent |
| `nashira.blue` | `#315B85` | Optional alternate palette |
| `nashira.surfaceLight` | `#F5F8F5` | Light surfaces |
| `nashira.surfaceDark` | `#10251F` | Dark surfaces |

These are initial design tokens, not a claim of finalized Material dynamic-color output.

### Theme modes
- Light.
- Dark.
- Follow system.

### Four coordinated palettes
1. Nashira Green — default.
2. Samudra Blue.
3. Zamrud Natural.
4. Krem Hangat.

### Typography
- Latin/UI: Roboto or platform system sans-serif.
- Arabic: Noto Naskh Arabic or another verified Arabic font with full shaping/diacritic support.
- Ensure Arabic text direction is RTL while Latin and translation remain LTR.
- Test diacritic clipping, line height, mixed-script punctuation, and small screens.

### Reading hierarchy
1. Latin: primary and largest.
2. Arabic: prominent but secondary.
3. Translation: smaller, readable, optionally collapsible.

The hierarchy is a design priority, not a fixed ratio. Allow users to adjust sizes independently.

### Launcher icon direction
Recommended concept: an open book with a subtle Islamic architectural/arch motif, in a Nashira-green adaptive icon background. No small lettering. Provide:
- Android adaptive foreground/background.
- Monochrome themed icon.
- Web/PWA 192px and 512px icons.
- Favicon.
- High-resolution master SVG/PNG.
Use a safe central composition that survives circle, squircle, and rounded-square masks.

---

## 6. Functional requirements

### Dashboard and reading
- Open each of the four role guides.
- Resume the last reading position.
- Display reading progress.
- Navigate sequentially.
- Change text sizes and visibility.
- Bookmark a section.
- Preserve progress locally.

### Schedule management
- Create, edit, view, and cancel an event.
- Store event title, date, time, location, and notes.
- Assign officers to each of the four roles.
- Display upcoming and past events.
- Handle timezone/local date correctly.

### Officer management
- Add, edit, deactivate, reactivate, and remove officers.
- Store display name and role eligibility.
- Search and filter.
- Keep historical assignments stable.
- Validate that a role assignment uses an eligible active officer unless an explicit override is recorded.

### Rotation
- Separate queue per role.
- Manual override.
- Skip/replace functionality.
- Rotation state must only advance according to a clearly defined event completion policy.
- Cancelled events must not unexpectedly consume a turn.
- Show a preview of the next officer before confirmation.
- Record why an override occurred.

### Backup and restore
- Export user-managed data to a versioned JSON file.
- Validate file schema before importing.
- Offer merge/replace policy explicitly.
- Never overwrite existing data without confirmation.
- Content library and user data should be separable.
- Include backup creation date and schema version.

### Offline
Core functionality must work without network:
- Open all installed/validated reading content.
- Browse officer list.
- Browse/create local schedules.
- Assign officers.
- View history.
- Bookmark and resume reading.
- Change preferences.

---

## 7. Content library and religious-content governance

Four content collections:
- `mc/`
- `yasin/`
- `tahlil/`
- `doa/`

### Content record schema

```json
{
  "id": "tahlil_001",
  "category": "tahlil",
  "sequence": 1,
  "title": "Istighfar",
  "arabic": null,
  "latin": null,
  "translation": null,
  "audio": null,
  "notes": "",
  "source": {
    "name": null,
    "reference": null,
    "edition": null
  },
  "validation": {
    "arabic": "pending",
    "harakat": "pending",
    "latin": "pending",
    "translation": "pending",
    "sequence": "pending",
    "reviewer": null,
    "reviewedAt": null
  },
  "contentVersion": 1
}
```

### Required content rules
- Do not generate Quranic verses or prayers from model memory and label them authoritative.
- Use identifiable, reliable references for Arabic and translations.
- Record the source/edition and reviewer.
- Validate Arabic letters, harakat, punctuation, and verse boundaries.
- Validate transliteration consistency and readability.
- Confirm local tahlil sequence with the Owner/reviewer.
- Clearly distinguish optional/local customary sections from Quranic text and established prayers.
- Preserve content version history.
- Do not publish a content record as validated while any required validation field is pending.

### Suggested content status
`draft` → `review_required` → `approved` → `published` → `superseded`.

---

## 8. Technical architecture

### Product architecture
Two platform applications with shared domain and content contracts.

**Web/PWA**
- React + TypeScript.
- Responsive component system.
- PWA manifest and service worker.
- IndexedDB for local persistence.
- Accessible keyboard and touch navigation.
- Offline cache for application shell and approved content.

**Android Native**
- Kotlin.
- Jetpack Compose.
- Material 3.
- MVVM / unidirectional data flow.
- Room for structured local data.
- DataStore for preferences.
- Android lifecycle-aware state collection.
- Adaptive layouts for phone/tablet.

### Shared contracts
Share or mirror:
- Content schema.
- Role identifiers.
- Event and assignment models.
- Rotation rules.
- Validation rules.
- Design tokens.
- Backup format.

Do not attempt to share platform UI code if it compromises native quality. The Web PWA is the initial live-preview target; Android native implementation follows the approved platform phase.

### Suggested repository layout

```text
nashira.tahlil/
├── README.md
├── CHANGELOG.md
├── LICENSE
├── docs/
│   ├── MASTER_BUILD.md
│   ├── PRODUCT_CONCEPT.md
│   ├── UI_UX_GUIDELINES.md
│   ├── DESIGN_SYSTEM.md
│   ├── ARCHITECTURE.md
│   ├── ROADMAP.md
│   ├── VERSIONING.md
│   ├── CONTENT_VALIDATION.md
│   └── DECISIONS.md
├── src/                       # Initial React PWA workspace
│   ├── app/
│   ├── components/
│   ├── features/
│   ├── design-system/
│   ├── data/
│   └── styles/
├── android/                   # Native Android added in its approved phase
│   ├── app/
│   └── gradle/
├── shared/
│   ├── schemas/
│   ├── domain/
│   └── design-tokens/
├── content/
│   ├── mc/
│   ├── yasin/
│   ├── tahlil/
│   └── doa/
├── assets/
│   ├── branding/
│   ├── icons/
│   └── illustrations/
└── tests/
    ├── unit/
    ├── integration/
    └── content/
```

This is a target structure. Inspect the existing repository and preserve its current files/history before making structural changes.

---

## 9. Development roadmap and phase gates

Each phase status:
`NOT_STARTED` → `IN_PROGRESS` → `READY_FOR_AUDIT` → `APPROVED`.

A phase may only advance after audit and explicit Owner sign-off.

### Phase 00 — Project Foundation & Governance
Deliverables:
- Repository audit.
- Product requirements.
- Architecture baseline.
- Documentation structure.
- Versioning and changelog policy.
- Content governance.
- Decision log.
Exit criteria: baseline docs reviewed and approved.

### Phase 01 — UI/UX Foundation
Subphases:
- 01.00 Design tokens and typography.
- 01.01 Color system and theme engine.
- 01.02 Navigation architecture.
- 01.03 Splash, onboarding, dashboard.
- 01.04 Four officer role screens.
- 01.05 Reading interface.
- 01.06 Schedule and officer management screens.
- 01.07 Settings and About.
- 01.08 Responsive web layouts.
- 01.09 Visual audit and UI sign-off.

Deliverables:
- Full screen inventory and designs.
- Reusable component library.
- Responsive PWA preview.
- Light/dark/theme states.
- Empty/loading/error states.
Exit criteria: all screens reviewed; no major visual gaps; Owner approves.

### Phase 02 — UI Implementation
- Implement approved UI components and navigation.
- Use clearly identified mock data.
- Wire basic interactions.
- Add accessibility and responsive behavior.
Exit criteria: screen and navigation acceptance tests pass.

### Phase 03 — Content Library
- Implement content schema and loaders.
- Add MC/Yasin/Tahlil/Doa content only from reviewed sources.
- Build content validation workflow.
- Test ordering and display.
Exit criteria: required content is reviewed and approved.

### Phase 04 — Officers & Rotation
- Roster CRUD.
- Per-role queues.
- Manual assignments and overrides.
- Rotation preview and event history.
Exit criteria: rotation edge-case tests pass.

### Phase 05 — Reading Experience
- Reading preferences.
- Fullscreen.
- Bookmark/resume.
- Progress.
- Offline reading.
- Optional audio integration after rights/source review.
Exit criteria: reading usability and offline tests pass.

### Phase 06 — Data, Backup & Platform Integration
- Local persistence.
- Backup/restore.
- Shared schemas.
- PWA offline support.
- Android Native implementation and parity.
- Optional sync architecture evaluation.
Exit criteria: migration, backup, restore, and platform tests pass.

### Phase 07 — QA, Security & Final Release
- Functional and regression testing.
- Content audit.
- Accessibility review.
- Device/browser compatibility.
- Offline and data recovery tests.
- Release documentation.
Exit criteria: all release blockers closed and Owner approves `1.0.0`.

---

## 10. Versioning policy

Follow the Owner-defined sequence:

| Track | Versions | Intended purpose |
|---|---|---|
| Beta | `0.0.1`–`0.0.5` | Initial build and UI/UX refinement |
| Alpha | `0.1.0`–`0.1.5` | Feature/content integration and testing |
| Stable | `1.0.0+` | Production release and subsequent updates |

Suggested milestones:
- `0.0.1-beta`: initial project build.
- `0.0.2-beta`: design system refinement.
- `0.0.3-beta`: navigation and dashboard.
- `0.0.4-beta`: all planned screens.
- `0.0.5-beta`: UI milestone and visual audit.
- `0.1.0-alpha`: feature integration begins.
- `0.1.1-alpha`: content integration.
- `0.1.2-alpha`: officers and rotation.
- `0.1.3-alpha`: reading and offline.
- `0.1.4-alpha`: platform integration testing.
- `0.1.5-alpha`: alpha acceptance milestone.
- `1.0.0`: stable release after Phase 07 approval.

Record every version change in `CHANGELOG.md`. Do not claim a milestone is complete solely because the version string changed.

---

## 11. Google AI Studio workflow and live preview

Initial strategy selected by Owner:
**Live React PWA in `src` with docs and schemas for Android.**

This means:
- React PWA is the initial live-preview implementation.
- Android Native specifications and shared schemas are prepared from the start.
- Native Kotlin/Compose scaffolding is deferred until its approved implementation phase.
- The PWA is not a replacement for the Android Native target.

### Live preview requirements
- Preview must update from current workspace source after code changes.
- A GitHub push must not be required to inspect local workspace changes.
- GitHub push is a separate version-control operation.
- Report preview/build errors accurately.
- Do not say preview is updated if it has not been verified.

### Git workflow
- Inspect repository before changes.
- Preserve history and existing work.
- Make focused changes.
- Run available checks.
- Review diff.
- Commit/push only when the Owner requests or approves.
- Never expose or hardcode GitHub tokens, API keys, or secrets.
- Use environment variables/secret management for credentials.

---

## 12. Development governance and acceptance

### Non-negotiable rules
1. Do not change application ID.
2. Do not rename the repository.
3. Do not recreate an existing project.
4. Do not delete or overwrite existing work without approval.
5. Do not skip phase gates.
6. Do not implement future-phase features without approval.
7. Do not use unvalidated religious content as final content.
8. Do not require internet for core reading.
9. Keep Android and Web domain behavior consistent.
10. Maintain docs, changelog, tests, and decision log.
11. Always provide a live preview when supported by the workspace.
12. Do not claim tests/builds passed unless executed.

### Required reports at each phase
- Scope completed.
- Files created/modified.
- Architecture decisions.
- Preview/build status.
- Tests run and results.
- Known issues and risks.
- Deferred items.
- Version/changelog impact.
- Next phase recommendation.
- Explicit request for Owner sign-off.

### Phase sign-off template
```text
PHASE:
STATUS: READY_FOR_AUDIT

DELIVERABLES:
- ...

TESTS:
- ...

PREVIEW:
- ...

KNOWN ISSUES:
- ...

DEFERRED:
- ...

OWNER DECISION REQUIRED:
- APPROVE / REQUEST REVISION
```

---

## 13. Open decisions to resolve before relevant implementation

Do not invent answers. Record these as pending and ask the Owner at the appropriate phase:
- Final authoritative sources and reviewers for each content category.
- Exact local tahlil sequence and optional customary sections.
- Whether a role can be assigned to more than one person.
- Whether officers can be eligible for multiple roles.
- Rotation advancement policy for cancelled or partially completed events.
- Backup encryption/password policy.
- Whether cloud sync is ever required and which provider is approved.
- Audio source, licensing, and download policy.
- Final license for the software and content assets.

---

## 14. Initial execution order

1. Audit the current GitHub repository and AI Studio workspace.
2. Report existing files, framework, scripts, and current preview state.
3. Create/align Phase 00 documentation without destroying existing work.
4. Present the Phase 00 audit and request Owner approval.
5. After approval, begin Phase 01.00 design tokens and typography.
6. Build the React PWA preview incrementally.
7. Keep Android Native specification and schemas aligned.
8. Stop at each phase gate for audit and Owner sign-off.

**Current reconciled status (2026-12-04 — Web PWA `0.0.10-beta`):**
- Global navigation has been superseded per Owner-approved **TASK-01 v2** (`Beranda`, `Bacaan`, `Ibadah`, `Komunitas` containing `Workspace Selector`/`Jadwal`/`Petugas`, and `Akun` containing `Settings`), with `BerandaView` aligned to **TASK-02 (`UX-04`/`UX-11`)**.
- Theme system expanded from 4 baseline palettes to 9 Material You palettes; interface languages expanded to 12 languages (`ID`, `EN`, `MS`, plus 9 Indonesian regional languages).
- Remaining items requiring external Owner confirmation or native build environment before `1.0.0`: `OPEN-002` (formal religious content reviewer), `OPEN-003` (final RT 17 customary tahlil order), `OPEN-010` (final `LICENSE`), and native Android Kotlin/Capacitor verification outside this Web sandbox.


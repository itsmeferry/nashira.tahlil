# NASHIRA — Global App Shell Visual Review

**Status:** DRAFT — OWNER REVIEW REQUIRED  
**Priority:** P0 — UX/UI readiness  
**Scope:** Android Native + Web  
**Source baseline:** Approved UX-01 and UX-02; supporting UX-11 and Core Screen Layout Blueprint  
**Authorization:** Documentation/design only. No source-code changes, Gemini AI Studio implementation, provisioning, backend work or deployment.

## 1. Purpose

Define the shared application frame that hosts every NASHIRA destination. This review establishes navigation placement, page structure, responsive behavior, global actions and persistent feedback. It does not approve individual page content or authorize implementation.

## 2. Visual direction

- Material 3 interaction language with NASHIRA's approved design system.
- Fresh, calm, modern, minimal and welcoming.
- Nashira Green is the primary brand identity; semantic tokens govern all states.
- Roboto for interface and Latin text; Noto Naskh Arabic for Arabic content.
- Light and Dark themes must preserve hierarchy and contrast.
- Use generous but efficient spacing on a 4dp grid.
- Avoid decorative elements that compete with reading or task completion.
- Do not invent exact colors, elevations, typography scales or component dimensions; source final values from canonical design tokens.

## 3. Global shell anatomy

### A. Top app bar

**Purpose:** Establish current location and expose only page-relevant actions.

- Leading area: navigation affordance when required by the platform or current hierarchy.
- Title: current destination or page title.
- Trailing area: contextual actions only (for example Search, Filter or More) when supported by that page.
- Avoid placing account, notification and workspace controls in every page header by default; their placement must remain consistent and not overcrowd the shell.
- On scroll-heavy pages, use the platform-appropriate pinned or collapsing behavior only when it improves context.

### B. Main content region

- Occupies the remaining available viewport between app chrome.
- Uses consistent page gutters and a clear content hierarchy.
- Supports vertical scrolling without moving persistent navigation out of reach.
- Constrains long-form reading width on large screens.
- Handles loading, empty, offline, error and access-denied states without changing the overall shell.
- Content must not be hidden behind system bars, keyboard, bottom navigation or persistent actions.

### C. Primary navigation

Five approved destinations, in this exact order:

1. Beranda
2. Bacaan
3. Ibadah
4. Komunitas
5. Akun

Rules:
- Labels remain visible on phone navigation.
- Selected state uses semantic container/icon/label treatment and is not color-only.
- Preserve destination order and names across Android and Web.
- Do not add a sixth top-level destination without Owner approval.
- Workspace selection is contextual to Komunitas, not a sixth global destination.
- Navigation changes destination; it must not silently discard unfinished user input.

### D. Global feedback and overlays

- Snackbar: short, non-blocking feedback for reversible or low-impact actions.
- Dialog: consequential confirmation, destructive action or decision requiring explicit response.
- Bottom sheet: compact contextual selection on phone where appropriate.
- Full-screen route: complex flows that need focus, such as onboarding or reading detail.
- Loading indicator/skeleton: preserves expected content geometry.
- Persistent offline/sync status: visible when it materially changes data freshness or action reliability.
- Overlays must respect system insets, keyboard and accessibility focus.

## 4. Responsive composition

| Form factor | Navigation | Content composition | Key constraints |
|---|---|---|---|
| Android phone | Material 3 Navigation Bar | Single content column | Keep primary destinations reachable; avoid cramped headers |
| Android tablet | Navigation Rail where width supports it | Wider content with bounded reading width | Avoid stretching text and cards across the full canvas |
| Foldable | Adaptive Navigation Bar/Rail based on available width | Single or dual pane according to width and posture | Reflow safely when folded/unfolded; preserve current task |
| Web desktop | Persistent sidebar/navigation rail | Main content plus optional contextual panel | Keyboard navigation, visible focus and bounded content width |
| Web narrow viewport | Compact navigation pattern consistent with responsive UX | Single column | Preserve all five destinations and touch-friendly targets |

Responsive breakpoints and exact dimensions remain tied to the canonical design-token and implementation platform decisions; this document does not introduce new numeric breakpoint values.

## 5. Proposed layout wireframes

These are structural descriptions, not pixel-perfect mockups.

### Phone — standard destination

```text
┌──────────────────────────────┐
│ System status area           │
├──────────────────────────────┤
│ Page title          Context  │
├──────────────────────────────┤
│                              │
│ Main page content            │
│                              │
│ Cards / lists / reading      │
│                              │
│                              │
├──────────────────────────────┤
│ Beranda Bacaan Ibadah Komunitas Akun │
└──────────────────────────────┘
```

### Tablet / foldable — expanded destination

```text
┌────────────────────────────────────────────┐
│ System / app top region                     │
├────────┬───────────────────────────────────┤
│ Nav    │ Page title             Context    │
│ Rail   ├───────────────────────────────────┤
│        │                                   │
│ Home   │ Main content                      │
│ Read   │                                   │
│ Ibadah │ Bounded content / optional pane   │
│ Com.   │                                   │
│ Account│                                   │
│        │                                   │
└────────┴───────────────────────────────────┘
```

### Desktop Web

```text
┌──────────────────────────────────────────────────────┐
│ App identity / global context                         │
├──────────────┬───────────────────────────┬───────────┤
│ Sidebar      │ Main content              │ Optional  │
│              │                           │ contextual│
│ Beranda      │ Page title + actions      │ panel     │
│ Bacaan       │                           │           │
│ Ibadah       │ Page content               │           │
│ Komunitas    │                           │           │
│ Akun         │                           │           │
└──────────────┴───────────────────────────┴───────────┘
```

## 6. Navigation and state behavior

- Preserve the selected destination when opening and closing a contextual overlay.
- Back behavior follows the current navigation stack; it must not unexpectedly exit the app from a nested screen.
- Re-selecting the active destination may return to its root only if this behavior is consistent and documented across platforms.
- Switching workspace must not alter the global destination structure.
- If a user lacks permission for a destination action, hide or disable the action according to the approved authorization UX; never imply access.
- Unsaved changes require a clear leave/discard decision.
- Global UI states follow UX-11 and remain visually distinct.

## 7. Accessibility and usability acceptance criteria

- All five primary destinations have readable labels and accessible names.
- Selected destination is identifiable without relying on color alone.
- Interactive targets meet platform accessibility guidance and have adequate spacing.
- Text and icon contrast remain legible in Light and Dark themes.
- Keyboard focus is visible and follows a logical order on Web.
- Screen-reader order follows visual and task hierarchy.
- Arabic content uses correct RTL direction and does not alter global navigation direction.
- Dynamic text scaling does not clip titles, labels or navigation.
- System insets, display cutouts, keyboard and fold posture are handled without obscuring controls.
- Motion and transitions do not block task completion and respect reduced-motion settings where supported.

## 8. Owner review decisions

Please review these items before this shell is marked approved:

1. **Phone navigation:** retain the five-item bottom Navigation Bar with labels — recommended baseline.
2. **Tablet/foldable navigation:** use adaptive Navigation Rail when width permits — recommended baseline.
3. **Desktop Web:** use persistent left sidebar with main content region — recommended baseline.
4. **Global top bar:** page title plus contextual actions only — recommended baseline.
5. **Workspace selector:** keep inside Komunitas, not in the global shell — consistent with UX-01.
6. **Global status:** show offline/sync feedback only when it materially affects freshness or action reliability — recommended baseline.

## 9. Explicit exclusions

This document does not decide or authorize:
- Exact pixel dimensions, breakpoints or final token values.
- Final icon artwork or production asset export.
- Backend, authentication, workspace provisioning or data contracts.
- Source-code changes or Gemini AI Studio implementation.
- Deployment, release or merge to main.

## 10. Approval record

**Current status:** DRAFT — pending Owner review.  
**Next step after review:** incorporate only explicitly approved changes, then proceed to the Beranda Dashboard visual review.  
**Implementation authorization:** separate explicit Owner approval required.

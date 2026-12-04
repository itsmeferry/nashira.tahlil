# NASHIRA — Consolidated UX Baseline (UX-01–UX-11)

**Status:** OWNER-APPROVED UX BASELINE — FINAL VISUAL AUDIT PENDING  
**Platforms:** Android Native (Kotlin/Jetpack Compose) and Web (React/TypeScript)  
**Owner:** itsmefsw

## Purpose

This document summarizes the normative UX baseline. Detailed specifications in the individual UX files remain authoritative for each module. This summary is an index and consistency reference, not a substitute for those specifications.

## Primary navigation

Five destinations:
1. Beranda.
2. Bacaan.
3. Ibadah.
4. Komunitas.
5. Akun.

Community Workspace is a primary navigation destination; Home is a dashboard.

## UX module baseline

| Module | Approved decisions |
|---|---|
| UX-01 Navigation | Five destinations; adaptive navigation by form factor |
| UX-02 Design System | Material 3; NASHIRA Design System; Nashira Green; Roboto + Noto Naskh Arabic; Light/Dark; 4dp grid; adaptive Android/Web language |
| UX-03 Onboarding/Auth | Three slides; skippable; preference setup; email/password + Google Sign-In; Personal Workspace; contextual permissions |
| UX-04 Dashboard | Balanced reading, ibadah and community hierarchy |
| UX-05 Reading | Arabic + Latin + translation; independent typography controls; inline audio; no global mini-player |
| UX-06 Tahlil | Mode Panduan + Mode Petugas; four roles; explicit per-reading and overall progress |
| UX-07 Ibadah | Contextual location permission; manual location fallback; Tasbih/Qiblat/Kalender Islam Coming Soon |
| UX-08 Community | Top selector; member status tabs; calendar + list; manual assignment; assisted rotation; invitations by Owner/Admin/Moderator |
| UX-09 Account | Editable profile; System/Light/Dark; Indonesian default; sync detail; category preferences; export/deletion request |
| UX-10 Notifications | Category filters; policy-based retention; push opt-in; opening detail marks read; critical security separate |
| UX-11 Global States | Cached offline data; inline errors/retry; manual conflict resolution; snackbar/simple success and dialog/consequential success |

## Cross-platform interaction rules

- Shared domain state semantics, content meaning, validation and error categories.
- Android uses native Material 3/Compose interaction patterns.
- Web uses responsive React patterns and accessible keyboard navigation.
- Platform differences must not change ownership, permission or domain behavior.
- Arabic is RTL; Latin and translation are LTR.
- Empty state must not mask access denial.
- Offline state must not imply cloud freshness.
- Success must be shown only after the operation confirms success.
- Conflicts in schedules, assignments and rotation require explicit resolution.

## Required states by module

All applicable modules must cover:
- Loading.
- Empty.
- Offline/local-only.
- Recoverable error and retry.
- Authentication expired where relevant.
- Access denied.
- Sync pending/failed.
- Conflict.
- Success/confirmation.
- Responsive and accessibility behavior.

## Final visual audit — not yet complete

The following are acceptance tasks, not claims of completion:
1. Map every approved UX requirement to Android and Web screen IDs.
2. Verify navigation and workspace context consistency.
3. Verify light/dark palettes and semantic contrast.
4. Verify Arabic shaping, harakat clipping, RTL and mixed-script layout.
5. Verify phone, tablet, foldable and desktop breakpoints.
6. Verify accessibility, focus order, screen reader labels and touch targets.
7. Verify loading/empty/offline/error/access/conflict/success states.
8. Verify all sample/demo data is labelled and never presented as real.
9. Produce visual audit report and Owner sign-off.

## Individual specifications

See `UX_01_NAVIGATION.md` through `UX_11_GLOBAL_UI_STATES.md` in this directory.

## Approval boundary

UX-01 through UX-11 are approved design baselines. This document does not authorize implementation, provisioning, backend setup, production data migration or release.

# UX-03 — Onboarding & Authentication

**Status:** APPROVED BASELINE  
**Owner decision:** 2026-12-03

## Approved journey

Splash → Welcome → three-slide Onboarding → Preference Setup → Authentication → Personal Workspace → Home.

Onboarding may be skipped. Do not request location or notification permissions during onboarding.

## Three onboarding slides

1. Bacaan dalam satu tempat.
2. Temani rutinitas ibadah.
3. Bersama dalam komunitas.

## Authentication design

- Email/password.
- Google Sign-In.
- Validation, loading and error states.
- Password recovery.
- Secure session and sign-out experience.
- Account identity is global and separate from workspace membership.

Every authenticated account has a private Personal Workspace by default. Community Workspace participation is optional and requires invitation or approved access.

## Permission timing

Location permission is requested only when the user opens Prayer Schedule. Notification permission is contextual and must not be requested as an onboarding blocker.

## Security boundary

Authentication proves identity; it does not grant Community Workspace access. Workspace membership and permissions are checked separately. Account linking must not silently merge identities based only on matching email text.

## Approval boundary

The journey and authentication methods are approved as UX/product baseline. Provider provisioning, OAuth setup, backend implementation and application code remain unauthorized.

# UX-02 — Global Design System & Component Specification

**Status:** APPROVED BASELINE  
**Owner decision:** 2026-12-03

## Approved baseline

- Material 3 with NASHIRA Brand Design System.
- Nashira Green is the primary brand palette.
- Typography: Roboto for UI/Latin and Noto Naskh Arabic for Arabic reading.
- Light and Dark modes.
- 4dp spacing grid with semantic color tokens.
- Dedicated Arabic reading typography controls.
- Adaptive navigation and responsive layouts.
- Shared Android/Web design language with platform-native behavior.

## Visual principles

Fresh, calm, modern and minimal. Use natural Islamic-inspired visual cues without excessive ornamentation. NASHIRA Design System is authoritative (OPEN-001 Option C); WargaKITA-17 is supplementary only.

## Tokens and layout

Spacing baseline: 4, 8, 12, 16, 24 and 32dp. Proposed component radii include 12dp small, 16dp cards, 24dp large containers and full pills; confirm against the canonical design-token files before implementation. Semantic tokens must support Light and Dark themes. Dynamic Color is optional with a fixed NASHIRA brand fallback.

## Reading typography

Arabic uses Noto Naskh Arabic and RTL direction. Latin and translation use Roboto and LTR direction. Arabic, Latin and translation visibility and size are independently configurable.

## Responsive behavior

- Phone: Navigation Bar.
- Tablet: Navigation Rail.
- Foldable: adaptive single/dual pane.
- Desktop: sidebar plus content.
- Maintain accessible contrast, readable line lengths and touch targets.

## Component families

Navigation, action, content, input, feedback, reading, workspace and global-state components.

## Approval boundary

The design system baseline is approved. Exact token values must remain sourced from `shared/design-tokens/tokens.json` and `docs/DESIGN_SYSTEM.md`. This approval does not authorize implementation.

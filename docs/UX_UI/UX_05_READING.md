# UX-05 — Reading Experience

**Status:** APPROVED BASELINE  
**Owner decision:** 2026-12-03

## Approved display

Default reading layers:
1. Arabic.
2. Latin transliteration.
3. Indonesian translation.

Arabic is RTL using Noto Naskh Arabic. Latin and translation are LTR using Roboto. Each layer has independent visibility and typography controls.

## Audio

- Inline audio player on the reading page.
- No persistent global mini-player.
- States: Idle, Playing, Paused, Unavailable.
- Audio starts only after explicit user action.
- Leaving the reading page stops playback.
- Unavailable audio is clearly labelled.

## Personal reading controls

Bookmark, resume position, progress and reading preferences are personal-owned. Progress supports clear per-reading and overall representation where relevant.

## Content integrity

Every content record needs source, version, reviewer, review status and review date. Arabic, transliteration, translation, source and sequence require human editorial validation. Unreviewed content must not be represented as Verified.

## States and platforms

Support normal, loading, offline, audio-unavailable, empty, error and fullscreen states. Android and Web share reading semantics but use platform-appropriate UI.

## Approval boundary

Reading UX is approved. Content approval and audio licensing are separate governance decisions; this UX approval does not validate religious content or authorize implementation.

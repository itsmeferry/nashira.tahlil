# NASHIRA — UX-First Priority & Deferred Backlog

**Status:** OWNER-DIRECTED WORKING BASELINE — DOCUMENTATION ONLY  
**Owner direction:** Prioritize UI/UX readiness; keep non-urgent governance and implementation details as Draft until needed.  
**Scope:** Planning and documentation only. This record does not authorize source-code changes or app implementation.

## 1. Priority decision

The project will prioritize making the NASHIRA interface implementation-ready before completing every non-urgent governance, backend, and advanced security detail.

### P0 — UX/UI readiness

1. Consolidate the approved UX-01 through UX-11 decisions into one coherent interface specification.
2. Reconcile navigation, page hierarchy, responsive behavior, and Android/Web presentation rules.
3. Finalize the screen inventory and page-level interaction specifications.
4. Specify reusable components, typography, spacing, colors, icons, and reading controls against the approved NASHIRA Design System.
5. Specify shared UI states: loading, empty, offline, error, access denied, conflict, and success.
6. Prepare a Gemini AI Studio implementation handover with explicit screen order, acceptance criteria, and mock-data labeling rules.
7. Present a UX/UI Readiness Review to the Owner before any implementation begins.

## 2. Deferred items — keep as Draft

The following work is intentionally deferred and must remain visible in project documentation:

- Phase 02B.4-C7: archive, retention, and permanent deletion policy — **not decided / Draft**.
- Phase 02B.4-D: detailed data ownership, privacy, retention, and deletion decisions — **Draft**, except for separately approved high-level principles.
- Detailed inactivity thresholds, evidence standards, notice periods, and appeal path for inactive Owner recovery — **Draft**.
- Detailed role/permission matrix beyond explicitly approved permissions — **Draft**.
- Exact retention durations and notification retention values — **Draft**.
- Production backend provider, production hosting/region/plan, and production provisioning — **Undecided / Draft**.
- Advanced threat modeling, monitoring, compliance workflows, incident response, and advanced security test suites — **Coming Soon / Deferred**.
- Detailed API payloads, physical database schema, and integration implementation — **Draft**, while the approved architecture principles remain preserved.

Deferring an item does not cancel or overwrite previously approved decisions. C1–C6 remain approved exactly within their recorded scope. C7 remains unapproved until the Owner makes an explicit decision.

## 3. Implementation boundary

This priority change does not authorize implementation. Until separate explicit Owner approval:

- Do not modify application source code.
- Do not implement UI in Gemini AI Studio.
- Do not provision backend, database, OAuth, cloud resources, or production services.
- Do not deploy or merge to `main`.
- Documentation consolidation, design specification, review, and preparation of implementation instructions remain within the current documentation-only scope.

## 4. Next gate

The next deliverable is a consolidated UX/UI Readiness package and Owner review. Only after the Owner explicitly approves implementation scope may UI implementation begin in Gemini AI Studio. UI work may use clearly labeled mock/demo data if separately authorized; mock data must never be presented as verified project or user data.

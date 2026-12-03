# NASHIRA — Master Documentation Index

**Status:** CONSOLIDATION DRAFT — OWNER REVIEW REQUIRED  
**Repository:** `itsmeferry/nashira.tahlil`  
**Documentation branch:** `docs/master-knowledge-base-consolidation`  
**Baseline:** `feature/phase-02b-technical-foundation-audit`  
**Owner authority:** itsmefsw

> This index is the entry point to NASHIRA's product, architecture, phase, UX, governance and build documentation. It does not replace source records or approve implementation.

## Read first

1. [Master Builder](MASTER_BUILDER.md) — current product and engineering baseline.
2. [AI Handover](AI_HANDOVER.md) — minimum context required to resume work safely.
3. [Owner Decision Register](../GOVERNANCE/OWNER_DECISION_REGISTER.md) — authoritative record of Owner decisions.
4. [Documentation Policy](../GOVERNANCE/DOCUMENTATION_POLICY.md) — rules for maintaining this knowledge base.

## Phase records

- [Phase Register](../PHASES/PHASE_REGISTER.md)
- [Phase 00 Foundation Record](../PHASES/PHASE_00_FOUNDATION_RECORD.md)
- [Phase 01 UX Foundation Record](../PHASES/PHASE_01_UX_FOUNDATION_RECORD.md)
- [Phase 02B Technical Foundation Record](../PHASES/PHASE_02B_TECHNICAL_FOUNDATION_RECORD.md)
- [Phase 02B Sync & API Contract Baseline](../PHASES/PHASE_02B_SYNC_AND_API_CONTRACT_BASELINE.md)
- [Phase 02B Workspace Governance](../PHASES/PHASE_02B_WORKSPACE_GOVERNANCE.md)
- [Phase 02B Documentation Reconciliation Audit](../PHASE_02B_DOCUMENTATION_RECONCILIATION_AUDIT.md)
- Phase 02A detailed record: [Repository & Build Governance](../PHASE_02A_REPOSITORY_GOVERNANCE.md)

## Existing source documents retained

| Existing document | Purpose | Current treatment |
|---|---|---|
| [MASTER_BUILD.md](../MASTER_BUILD.md) | Original master build specification | Historical source; contains superseded assumptions; preserve |
| [PRODUCT_CONCEPT.md](../PRODUCT_CONCEPT.md) | Original product concept | Historical source; reconcile against current Master Builder |
| [DECISIONS.md](../DECISIONS.md) | Earlier decision log | Historical decision source; reconcile IDs/statuses |
| [ARCHITECTURE.md](../ARCHITECTURE.md) | Earlier architecture | Historical source; contains legacy platform assumptions |
| [ROADMAP.md](../ROADMAP.md) | Earlier roadmap | Historical source; phase sequence requires v2.0 reconciliation |
| [PHASE_01_CHECKLIST.md](../PHASE_01_CHECKLIST.md) | Phase 01 screen checklist | Historical implementation-oriented checklist; not equivalent to current UX-01–11 approval |
| [PHASE_02A_REPOSITORY_GOVERNANCE.md](../PHASE_02A_REPOSITORY_GOVERNANCE.md) | Phase 02A evidence | Phase 02A COMPLETE — Owner-approved |
| [PHASE_02B_TECHNICAL_FOUNDATION_AUDIT.md](../PHASE_02B_TECHNICAL_FOUNDATION_AUDIT.md) | Source audit | Phase 02B design/audit work; not declared complete |
| [PHASE_02B_TRACEABILITY_AND_PLATFORM_MIGRATION.md](../PHASE_02B_TRACEABILITY_AND_PLATFORM_MIGRATION.md) | Source-to-target traceability | Design baseline; retain and reconcile |
| [PHASE_02B_BACKEND_IDENTITY_PROVIDER_EVALUATION.md](../PHASE_02B_BACKEND_IDENTITY_PROVIDER_EVALUATION.md) | Provider evaluation | Supabase non-production POC candidate only |
| [PHASE_02B_DATA_ARCHITECTURE_AUTHORIZATION_DESIGN.md](../PHASE_02B_DATA_ARCHITECTURE_AUTHORIZATION_DESIGN.md) | Data and authorization design | Design draft; distinguish approved constraints from proposals |
| [ADR-02B-001](../adr/ADR-02B-001-hybrid-workspace-model.md) | Hybrid workspace model | Accepted high-level product decision |
| [ADR-02B-002](../adr/ADR-02B-002-identity-auth-community-approval.md) | Identity/auth/workspace request | Accepted design baseline only |

## Current UX specifications

| UX | Document | Owner status |
|---|---|---|
| UX-01 | [Navigation & Information Architecture](../UX_UI/UX_01_NAVIGATION.md) | Approved baseline |
| UX-02 | [Design System & Components](../UX_UI/UX_02_DESIGN_SYSTEM.md) | Approved baseline |
| UX-03 | [Onboarding & Authentication](../UX_UI/UX_03_ONBOARDING_AUTH.md) | Approved baseline |
| UX-04 | [Home Dashboard](../UX_UI/UX_04_DASHBOARD.md) | Approved baseline |
| UX-05 | [Reading Experience](../UX_UI/UX_05_READING.md) | Approved baseline |
| UX-06 | [Tahlil Guide](../UX_UI/UX_06_TAHLIL_GUIDE.md) | Approved baseline |
| UX-07 | [Ibadah](../UX_UI/UX_07_IBADAH.md) | Approved baseline |
| UX-08 | [Community Workspace](../UX_UI/UX_08_COMMUNITY.md) | Approved baseline |
| UX-09 | [Account & Settings](../UX_UI/UX_09_ACCOUNT_SETTINGS.md) | Approved baseline |
| UX-10 | [Notification Center](../UX_UI/UX_10_NOTIFICATION_CENTER.md) | Approved baseline |
| UX-11 | [Global UI States](../UX_UI/UX_11_GLOBAL_UI_STATES.md) | Approved baseline |

[Consolidated UX baseline](../UX_UI/FINAL_UI_UX_SPECIFICATION.md)

[UX/UI Readiness Screen Inventory](../UX_UI/UX_UI_READINESS_SCREEN_INVENTORY.md) — Draft screen map, reusable component inventory and visual acceptance checklist.

[Core Screen Layout Blueprint](../UX_UI/CORE_SCREEN_LAYOUT_BLUEPRINT.md) — Draft layout hierarchy and interaction notes for high-priority screens.

[Global App Shell Visual Review](../UX_UI/GLOBAL_APP_SHELL_VISUAL_REVIEW.md) — Draft review of shared app chrome, five-destination navigation, responsive composition and global interaction behavior.

## Phase 02B contract specifications

- [API Contract](../phase-02b/contracts/API_CONTRACT.md)
- [Domain Model Catalogue](../phase-02b/contracts/DOMAIN_MODEL_CATALOG.md)
- [Domain Event Catalogue](../phase-02b/contracts/DOMAIN_EVENT_CATALOG.md)
- [Cross-Platform Data Contract](../phase-02b/contracts/CROSS_PLATFORM_DATA_CONTRACT.md)
- [Error Code Registry](../phase-02b/contracts/ERROR_CODE_REGISTRY.md)
- [Versioning Policy](../phase-02b/contracts/VERSIONING_POLICY.md)
- [Validation Rules](../phase-02b/contracts/VALIDATION_RULES.md)
- [Contract Test Strategy](../phase-02b/contracts/CONTRACT_TEST_STRATEGY.md)
- [Synchronization Protocol](../phase-02b/contracts/SYNC_PROTOCOL.md)
- [Data Ownership Classification](../phase-02b/contracts/DATA_OWNERSHIP_CLASSIFICATION.md)

## Governance and engineering records

- [Owner Decision Register](../GOVERNANCE/OWNER_DECISION_REGISTER.md)
- [Documentation Policy](../GOVERNANCE/DOCUMENTATION_POLICY.md)
- Existing [Architecture Decision Records](../adr/)
- Existing [Phase 02A Repository Governance](../PHASE_02A_REPOSITORY_GOVERNANCE.md)
- Existing [Phase 02B audit and design documents](../)

## Phase status snapshot

| Workstream | Status | Notes |
|---|---|---|
| Phase 00 | Approved in existing roadmap; evidence reconciliation pending | Preserve original audit/report files |
| Phase 01 | Previous checklist says READY_FOR_AUDIT; current v2.0 UX baselines UX-01–11 approved | Do not equate UX approval with implementation or final visual audit |
| Phase 02A | COMPLETE — Owner approved 2026-12-03 | Repository/build governance only |
| Phase 02B | IN PROGRESS — documentation/design/audit | No implementation or provisioning |
| UX-01–UX-11 | Approved baseline | Screen-level visual consistency audit remains pending |
| Implementation | NOT AUTHORIZED by this documentation work | Separate approval required |

## Documentation status vocabulary

- `PROPOSED`: recommendation awaiting Owner decision.
- `APPROVED`: explicitly accepted by Owner for the stated scope.
- `DEFERRED`: intentionally postponed.
- `REJECTED`: explicitly declined.
- `SUPERSEDED`: replaced by a newer decision; retain the old record.
- `COMPLETED`: work completed and evidence verified.
- `DRAFT`: authored but not yet reviewed.

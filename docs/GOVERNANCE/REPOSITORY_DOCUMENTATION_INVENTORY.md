# NASHIRA — Repository Documentation Inventory

**Status:** INITIAL INVENTORY — VERIFIED AGAINST GITHUB TREE  
**Inventory ref:** `feature/phase-02b-technical-foundation-audit` at `b332dbc061843c345fd01c6406b926e188f4ecdc`  
**Prepared:** 2026-12-03  
**Scope:** repository documentation paths and documentation-adjacent assets; no source files modified.

## 1. Repository and branch facts

- Repository: `itsmeferry/nashira.tahlil`
- Default branch: `main`
- Main HEAD observed: `aa8fe44eee9c92ba04169086515091931b13f830`
- Phase 02A branch: `feature/phase-02a-repository-governance`
- Phase 02B branch: `feature/phase-02b-technical-foundation-audit`
- Documentation consolidation branch created from Phase 02B: `docs/master-knowledge-base-consolidation`
- Main was protected in the GitHub branch listing at inventory time. No merge to main was performed.

## 2. Existing root-level records

- `README.md`
- `CHANGELOG.md`
- `PHASE_00_PHASE_01_01_REVISION_AUDIT.md`
- `PHASE_00_PHASE_01_01_REVISION_REPORT.md`
- `SECURITY.md`

## 3. Existing Markdown under docs/

### Product, design and build
- `docs/MASTER_BUILD.md`
- `docs/PRODUCT_CONCEPT.md`
- `docs/DECISIONS.md`
- `docs/ARCHITECTURE.md`
- `docs/ROADMAP.md`
- `docs/PHASE_01_CHECKLIST.md`
- `docs/DESIGN_SYSTEM.md`
- `docs/UI_UX_GUIDELINES.md`
- `docs/VERSIONING.md`
- `docs/CONTENT_VALIDATION.md`

### Phase 02 records
- `docs/PHASE_02A_REPOSITORY_GOVERNANCE.md`
- `docs/PHASE_02B_TECHNICAL_FOUNDATION_AUDIT.md`
- `docs/PHASE_02B_TRACEABILITY_AND_PLATFORM_MIGRATION.md`
- `docs/PHASE_02B_BACKEND_IDENTITY_PROVIDER_EVALUATION.md`
- `docs/PHASE_02B_DATA_ARCHITECTURE_AUTHORIZATION_DESIGN.md`

### ADR
- `docs/adr/ADR-02B-001-hybrid-workspace-model.md`
- `docs/adr/ADR-02B-002-identity-auth-community-approval.md`

## 4. Documentation-adjacent assets under docs/

- `docs/android-launcher-pack/` contains launcher master PNGs, Android mipmap resources, monochrome/round/square/squircle variants, Play Store asset and preview verification image.
- `docs/android-launcher-pack/README_INTEGRASI.md` describes launcher asset integration.
- `docs/android-launcher-pack/PREVIEW_VERIFICATION.png` and other binary assets are retained unchanged.

## 5. Existing product implementation and visual evidence (not documentation edit targets)

- `screenshots/` contains UI screenshots, including notification center and reader previews.
- `public/`, `src/`, `shared/`, `content/` and `tests/` are application, design-token, content/schema and test source areas.
- No source, test, content, CI, deployment or configuration paths are included in this documentation consolidation change set.

## 6. Initial documentation drift findings

The following legacy files contain statements that conflict with later approved NASHIRA v2.0 decisions:
- `docs/MASTER_BUILD.md`: initial model describes no mandatory login, offline-first single-device assumptions and later Android scaffolding.
- `docs/PRODUCT_CONCEPT.md`: describes no mandatory account/cloud backend for the initial release.
- `docs/DECISIONS.md`: older DEC-001 records the initial live React PWA strategy as platform baseline.
- `docs/ARCHITECTURE.md`: older platform/storage sequencing and Web/Android target assumptions.
- `docs/ROADMAP.md` and `docs/PHASE_01_CHECKLIST.md`: phase and screen sequencing predates current v2.0 UX and platform decisions.
- `docs/UI_UX_GUIDELINES.md`: older navigation naming/layout details differ from the currently approved five-destination model.

These files are preserved. Current controlling decisions are consolidated in `docs/MASTER/MASTER_BUILDER.md`, `docs/GOVERNANCE/OWNER_DECISION_REGISTER.md`, current ADRs and `docs/UX_UI/`. A later reconciliation pass should add explicit superseded notes to legacy docs only after line-by-line review.

## 7. Scope exclusions

This inventory does not authorize or include:
- source code edits;
- test changes;
- religious content edits;
- design-token or asset changes;
- CI/workflow or deployment configuration changes;
- backend/database/auth provisioning;
- merge to `main`.

## 8. Validation follow-up

- Re-run inventory against the final documentation branch before PR creation.
- Compare changed paths against the baseline and verify every changed path is a documentation file.
- Validate all relative Markdown links.
- Confirm no credentials/secrets have been introduced.

# NASHIRA Documentation Governance Policy

**Status:** PROPOSED FOR OWNER REVIEW  
**Applies to:** product, phase, architecture, UX, build and release documentation.

## 1. Purpose

Maintain a durable, auditable knowledge base so that product intent, Owner decisions, phase history, architecture constraints and implementation boundaries survive across sessions and contributors.

## 2. Source-of-truth hierarchy

When documents conflict, resolve in this order:

1. Latest explicit Owner decision with traceable date/context, recorded in Owner Decision Register.
2. Accepted ADR for architecture decisions, provided it does not conflict with a later explicit Owner decision.
3. Current approved Master Builder / PRD and phase-approved specifications.
4. Phase audit reports and traceability documents.
5. Historical concept, roadmap, checklist and build documents.
6. Unapproved proposals, notes and generated drafts.

A higher-ranked source does not silently erase lower-ranked history. Record the conflict and disposition.

## 3. Required metadata

Every normative document should include:
- Title and stable document ID.
- Status: DRAFT, PROPOSED, APPROVED, DEFERRED, SUPERSEDED or COMPLETED.
- Owner/authority.
- Prepared/decision date where known.
- Phase and scope.
- Related decision IDs and documents.
- Implementation authorization status.

Never invent approval dates, reviewers, evidence or completion status.

## 4. Decision lifecycle

Each decision must record:
- Stable ID.
- Topic and exact decision.
- Status.
- Date and source context.
- Scope and consequences.
- Related superseding decision, if any.
- Whether it authorizes implementation (default: no).

Statuses:
- PROPOSED, APPROVED, DEFERRED, REJECTED, SUPERSEDED.

Approval is scoped: approval of a UX baseline, ADR or design choice does not authorize implementation, provisioning, production selection or phase completion unless expressly stated.

## 5. Phase record requirements

Each phase must maintain:
1. Phase charter and scope.
2. Baseline and dependencies.
3. Source inventory and evidence.
4. Deliverable register.
5. Decision register links.
6. Risks, open questions and deferred items.
7. Acceptance criteria.
8. Audit findings and revisions.
9. Owner approval record.
10. Final status and next-phase gate.

Keep append-only history where practical. Corrections should explain what changed and why.

## 6. Change management

- Documentation changes are made on a scoped branch.
- Preserve existing documents; use superseding documents and explicit cross-links rather than destructive rewrites.
- Review diffs before commit.
- Keep commits focused and descriptive.
- Never merge to `main` without separate Owner approval.
- Never mix documentation-only commits with application source/configuration changes.
- Do not modify CI or deployment workflows as part of documentation consolidation.
- If a document's truth status changes, update its metadata and the decision/phase index.

## 7. Traceability and links

- Use relative links within the repository.
- Every current baseline decision should link to its source record.
- Master Index must link to all normative docs and phase evidence.
- Handover must point to Master Index and Decision Register.
- Avoid duplicate competing sources of truth; designate one normative document per topic.

## 8. Validation

Before a documentation PR is ready:
- Verify all internal Markdown links.
- Verify referenced paths and filenames.
- Check duplicate IDs.
- Check status consistency between index, phase records and decision register.
- Check unresolved conflicts and explicitly label them.
- Verify no secrets, credentials or sensitive tokens were introduced.
- Review diff and changed-file list to confirm only allowed documentation paths changed.

## 9. Security and privacy

Never include access tokens, API keys, service-role keys, passwords, private user data or production credentials. Use placeholders in examples. Historical credential exposure should be handled by revocation/rotation outside repository documentation; never reproduce the secret.

## 10. Release and archival

A documentation snapshot/tag may be created only after Owner review. Documentation versioning is independent of application versioning. Historical docs remain available and are marked SUPERSEDED only when a newer approved document replaces their normative role.

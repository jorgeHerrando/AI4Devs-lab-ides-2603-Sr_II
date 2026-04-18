# Ticket 3 - End-to-End Hardening, CORS Validation, and Spec Evidence

## Objective
Harden and document the full Add Candidate feature so it is production-safe, acceptance-traceable, and consistent with Spec Driven Development, Clean Architecture, and SOLID principles.

## Business Value
Reduces delivery risk, ensures cross-origin interoperability, and leaves clear implementation evidence for QA and future maintenance.

## In Scope
- Cross-layer hardening of backend/frontend integration.
- CORS behavior verification from frontend origin.
- Documentation of migration, architecture decisions, and API contract.
- Acceptance-criteria-to-tests traceability matrix.
- Quality gates for both packages.

## Out of Scope
- Full auth and RBAC.
- Penetration testing automation.
- Data retention policy or archival workflows.

## Implementation Requirements
1. Security and privacy hardening
   - Ensure backend never sends stack traces in production-like responses.
   - Ensure upload restrictions are enforced server-side regardless of frontend checks.
   - Ensure path safety and safe file names for storage.
   - Avoid logging sensitive candidate data in plain logs.

2. CORS and interoperability evidence (mandatory)
   - Confirm CORS allows expected frontend origin (`http://localhost:3000`).
   - Confirm preflight and multipart POST behavior.
   - Document env-driven CORS config keys and defaults.

3. Migration and persistence evidence (mandatory)
   - Confirm candidate table is created through Prisma migration file, not manual SQL edits.
   - Include migration command used and expected migration artifact location.
   - Document rollback strategy assumption for local/dev workflows.

4. Architecture and SOLID evidence
   - Document final backend layering (`routes`, `controllers`, `use-cases`, `repositories`, `infrastructure`) and dependencies direction.
   - Document final frontend layering (`pages`, `components`, `services`, `domain`, optional hooks) and responsibility boundaries.
   - Add short notes on how each SOLID principle is respected in implementation.

5. Contract and storage documentation
   - Update `README.md` with:
     - `POST /api/candidates` request contract
     - Validation and error response shape
     - CORS requirements for frontend
     - File rules (PDF/DOCX accepted; PDFs available from `frontend/public/files`)

6. Spec-driven traceability matrix
   - Add concise table mapping each acceptance criterion to:
     - Backend implementation point
     - Frontend implementation point
     - Automated test(s) and manual smoke check

7. Quality gates
   - Run builds/tests for both packages.
   - Ensure no newly introduced lint issues in touched files.
   - Ensure no regressions in baseline routes/UI loading.

## Suggested Files
- `README.md`
- `docs/tasks/` (append notes or create complementary evidence file if needed)
- Backend tests from Ticket 1
- Frontend tests from Ticket 2

## Required Verification Commands
- `cd backend && npx prisma migrate dev --name add_candidate_table` (already applied once; do not duplicate migration names)
- `cd backend && npm run prisma:generate`
- `cd backend && npm run build && npm run test`
- `cd frontend && npm run build && npm run test`

## Manual Smoke Checklist
- Create candidate with valid PDF and verify public link works.
- Create candidate with valid DOCX and verify successful creation.
- Submit missing required field and verify validation message.
- Submit invalid email and verify validation message.
- Simulate backend-down/network error and verify user-facing message.
- Verify request from frontend origin passes CORS policy.

## Definition of Done
- Migration artifact exists and is applied through Prisma workflow.
- CORS is implemented and verified for frontend use case.
- Architecture and SOLID evidence is documented for backend and frontend.
- Acceptance criteria are traceable to tests and smoke checks.
- Backend and frontend build/test pipelines pass.

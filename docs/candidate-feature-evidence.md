# Add Candidate Feature - Evidence

## Acceptance Criteria Traceability Matrix

| Acceptance Criterion | Backend Implementation | Frontend Implementation | Automated Evidence | Manual Smoke Check |
| --- | --- | --- | --- | --- |
| Visible function to add candidate from dashboard | N/A | `frontend/src/pages/RecruiterDashboardPage.tsx` + `frontend/src/components/AddCandidateButton.tsx` | `frontend/src/tests/App.test.tsx` (`shows Add Candidate action on dashboard`) | Dashboard loads and shows `Add Candidate` button |
| Data entry form with required fields | `POST /api/candidates` expects required fields in `backend/src/application/use-cases/create-candidate.use-case.ts` | `frontend/src/components/CandidateForm.tsx` with all required inputs | `frontend/src/tests/App.test.tsx` (`validates required fields before submit`) | Open form and verify all fields are rendered |
| Validation of complete/correct data | `CreateCandidateUseCase` validates required fields, email, file type/size | `validateCandidateForm` in `frontend/src/domain/candidate.ts` | `backend/src/tests/candidates.test.ts` (`rejects invalid email format`, `rejects unsupported file type`) | Submit invalid email and missing fields |
| CV upload in PDF/DOCX | Multer + file validation + storage in `backend/src/infrastructure/file-storage.service.ts` | File input accepts `.pdf,.docx` in `CandidateForm` | `backend/src/tests/candidates.test.ts` (`creates candidate with a PDF...`, `rejects unsupported file type`) | Upload PDF and DOCX files |
| Confirmation after successful submit | `201` payload in `backend/src/infrastructure/controllers/candidate.controller.ts` | Success status rendering in `RecruiterDashboardPage` | `frontend/src/tests/App.test.tsx` (`shows confirmation after successful submission`) | Submit valid candidate and read confirmation |
| Error and exception handling | Structured errors in `backend/src/app.ts` + app error classes | Error section in `RecruiterDashboardPage` + service error propagation | `backend/src/tests/candidates.test.ts` (`rejects duplicate candidate email`), `frontend/src/tests/App.test.tsx` (`shows server error message...`) | Simulate server/network failure and check message |
| Accessibility and compatibility | CORS and standardized contract in backend | Label associations, semantic form controls, responsive CSS in frontend | UI tests use role/label selectors in `App.test.tsx` | Keyboard navigation and mobile viewport check |

## CORS Evidence

- CORS middleware configured in `backend/src/app.ts`.
- Allowed origin list reads `CORS_ORIGIN` env variable (defaults to `http://localhost:3000`).
- Backend test coverage verifies response includes `access-control-allow-origin` header for allowed origins.

## Migration Evidence

- Prisma model updated: `backend/prisma/schema.prisma` (`Candidate` model).
- Migration generated and applied with:
  - `cd backend && npx prisma migrate dev --name add_candidate_table`
- Migration artifact:
  - `backend/prisma/migrations/20260418221639_add_candidate_table/migration.sql`

## SOLID and Layering Evidence

- Backend:
  - Route/controller/use-case/repository/infrastructure separation implemented.
  - Use-case depends on interfaces, not Prisma or filesystem concrete classes.
- Frontend:
  - UI components separated from API service.
  - Domain validation isolated from rendering concerns.
  - Hook orchestrates async state (loading/error/success) independently.

## Smoke Test Checklist

- [ ] Create candidate with valid PDF and verify success plus `/files/...` link.
- [ ] Create candidate with valid DOCX and verify success.
- [ ] Submit missing required field and verify validation.
- [ ] Submit invalid email and verify validation.
- [ ] Submit duplicate email and verify conflict message.
- [ ] Test backend unavailable and verify user-friendly error.

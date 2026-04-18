# Ticket 1 - Backend Candidate Intake API (Migration + CORS + Clean Architecture)

## Objective
Implement candidate creation in ATS with migration-driven persistence, CORS, and a Clean Architecture layout where domain owns ports/contracts.

## Required Architectural Boundaries
- `domain`:
  - Entities/value types (`candidate.ts`)
  - Ports/interfaces (`candidate-repository.port.ts`, `file-storage.port.ts`)
- `application`:
  - Use cases (`application/use-cases/create-candidate.use-case.ts`)
  - Application errors (`application/errors.ts`)
- `infrastructure`:
  - Controllers (`infrastructure/controllers/candidate.controller.ts`)
  - Adapter implementations (`infrastructure/prisma-candidate.repository.ts`, `infrastructure/file-storage.service.ts`)
- `routes`:
  - HTTP route wiring (`routes/candidate.routes.ts`)

## Implementation Requirements
1. Persistence
   - Define `Candidate` in `backend/prisma/schema.prisma`.
   - Create table through migration command:
     - `cd backend && npx prisma migrate dev --name add_candidate_table`
   - Keep migration artifact in `backend/prisma/migrations/.../migration.sql`.

2. API contract
   - `POST /api/candidates`
   - `multipart/form-data`
   - Required fields: `firstName`, `lastName`, `email`, `phone`, `address`, `education`, `workExperience`
   - Required file field: `cv`
   - Allowed formats: PDF and DOCX
   - Max size: 5MB

3. CORS
   - Configure middleware in app bootstrap.
   - Allow `http://localhost:3000` by default (env-overridable).

4. Validation and errors
   - Missing/invalid fields -> `400`
   - Duplicate email -> `409`
   - Unexpected errors -> `500`
   - Return structured error payload.

5. File storage
   - Store CV in `backend/uploads/cvs`.
   - If PDF, also copy to `frontend/public/files`.
   - Persist generated file path in DB.

## Suggested Files
- `backend/src/domain/candidate.ts`
- `backend/src/domain/candidate-repository.port.ts`
- `backend/src/domain/file-storage.port.ts`
- `backend/src/application/use-cases/create-candidate.use-case.ts`
- `backend/src/infrastructure/controllers/candidate.controller.ts`
- `backend/src/infrastructure/prisma-candidate.repository.ts`
- `backend/src/infrastructure/file-storage.service.ts`
- `backend/src/routes/candidate.routes.ts`
- `backend/src/app.ts`
- `backend/src/tests/candidates.test.ts`

## Verification
- `cd backend && npx prisma migrate dev --name add_candidate_table`
- `cd backend && npm run prisma:generate`
- `cd backend && npm run build`
- `cd backend && npm run test`
# Ticket 1 - Backend Candidate Intake API (Migration + CORS + Clean Architecture)

## Objective
Implement backend support to create candidates in ATS with proper layering (Clean Architecture), SOLID-aligned responsibilities, Prisma migration-based table creation, CORS setup, CV upload handling, and deterministic error responses.

## Business Value
Provides a stable and scalable API contract for candidate creation that frontend can consume safely across environments and browsers.

## In Scope
- Candidate persistence model in Prisma.
- SQL table creation through Prisma migration file and migration command.
- `POST /api/candidates` endpoint with multipart handling.
- Backend CORS configuration for frontend origin.
- Validation, upload constraints, and standardized error payloads.
- Tests for happy path and edge/error paths.

## Out of Scope
- Authentication and authorization.
- Candidate update/delete/list endpoints.
- CV parsing or extraction.

## Current Repo Context
- Backend is Express + TypeScript + Prisma.
- `backend/src/index.ts` is currently monolithic (app setup + routes together).
- Prisma schema currently has only `User`.

## Target Architecture (Clean + SOLID)
Implement a minimal layered design:
- `presentation` layer:
  - Routes (`routes/candidate.routes.ts`)
  - Controller (`controllers/candidate.controller.ts`)
- `application` layer:
  - Use case (`use-cases/create-candidate.use-case.ts`)
- `domain` layer:
  - Candidate entity/value object types and repository contract
- `infrastructure` layer:
  - Prisma repository implementation
  - File storage service implementation

SOLID constraints:
- Single responsibility: controller only maps HTTP to use case.
- Open/closed: repository/file services behind interfaces for easy extension.
- Liskov substitution: interfaces allow replacement implementations.
- Interface segregation: small focused interfaces (candidate repo, file storage).
- Dependency inversion: use case depends on abstractions, not Prisma/multer directly.

## Implementation Requirements
1. Prisma model and migration (mandatory)
   - Add `Candidate` model in `backend/prisma/schema.prisma`:
     - `id Int @id @default(autoincrement())`
     - `firstName String`
     - `lastName String`
     - `email String @unique`
     - `phone String`
     - `address String`
     - `education String`
     - `workExperience String`
     - `cvFileName String`
     - `cvFilePath String`
     - `createdAt DateTime @default(now())`
     - `updatedAt DateTime @updatedAt`
   - Generate migration file and apply it locally:
     - `cd backend && npx prisma migrate dev --name add_candidate_table`
   - Ensure migration SQL exists in `backend/prisma/migrations/.../migration.sql`.
   - Regenerate Prisma client after migration.

2. API contract
   - Route: `POST /api/candidates`
   - Content type: `multipart/form-data`
   - Required fields: `firstName`, `lastName`, `email`, `phone`, `address`, `education`, `workExperience`
   - Required file field: `cv`
   - Accepted formats: PDF and DOCX
   - Max size: explicit (recommended 5MB)

3. CORS setup (mandatory)
   - Add CORS middleware in app bootstrap.
   - Allow frontend local origin (`http://localhost:3000`) via env-configurable allowlist.
   - Allow methods/headers required for multipart POST.
   - Add test coverage or at least smoke test to ensure CORS headers are present.

4. Validation and error contract
   - Reject empty required fields.
   - Validate email format.
   - Validate file presence, mime type, and size.
   - Return structured errors:
     - `400` validation
     - `409` duplicate email
     - `500` internal error (no stack trace in response)

5. Storage rule
   - Backend receives and validates file.
   - Store original uploads under backend-controlled folder first (`backend/uploads/cvs`).
   - If uploaded file is PDF, copy/move it to frontend public storage path `frontend/public/files` to satisfy product requirement.
   - Persist final public path (for PDF) in `cvFilePath`.
   - Use safe generated names to avoid collisions or traversal.

## Suggested Files
- `backend/prisma/schema.prisma`
- `backend/prisma/migrations/*/migration.sql` (auto-generated)
- `backend/src/index.ts`
- `backend/src/routes/candidate.routes.ts`
- `backend/src/controllers/candidate.controller.ts`
- `backend/src/use-cases/create-candidate.use-case.ts`
- `backend/src/repositories/candidate.repository.ts`
- `backend/src/infrastructure/prisma-candidate.repository.ts`
- `backend/src/infrastructure/file-storage.service.ts`
- `backend/src/tests/candidates.test.ts`

## Acceptance Criteria Mapping
- Data intake and processing -> candidate saved through use case + repository.
- Validation -> invalid payload/file rejected with 400.
- CV upload -> PDF/DOCX accepted, PDF available from frontend public files.
- Confirmation -> 201 with success payload.
- Error handling -> 409/500 user-safe messages.
- Cross-origin compatibility -> CORS allows frontend request.

## Verification
- `cd backend && npx prisma migrate dev --name add_candidate_table`
- `cd backend && npm run prisma:generate`
- `cd backend && npm run build`
- `cd backend && npm run test`

## Definition of Done
- Candidate table created through migration file and command.
- Endpoint implemented with layered architecture and SOLID boundaries.
- CORS correctly configured for frontend origin.
- PDF storage rule to `frontend/public/files` is functional.
- Backend build and tests pass.
# Ticket 1 - Backend Candidate Intake API

## Objective
Implement backend support to create candidates in ATS, including required data validation, CV upload (PDF/DOCX), persistence, and robust error handling.

## Business Value
Enables recruiters to register candidates in the system and start selection workflows with complete candidate profiles.

## In Scope
- Prisma model for candidate data.
- `POST /candidates` endpoint.
- Multipart form parsing with file upload.
- Input and file validation.
- Structured success and error responses.
- Automated integration tests for endpoint behavior.

## Out of Scope
- Authentication and authorization.
- Candidate listing, editing, or deleting.
- OCR or AI parsing of CV content.

## Current Repo Context
- Backend is Express + TypeScript + Prisma.
- Current `backend/src/index.ts` only exposes a basic `/` route.
- Prisma schema currently has only `User`.
- Existing backend tests are minimal and currently inconsistent with actual `/` response.

## Implementation Requirements
1. Data model
   - Add `Candidate` model migration with the following props:
     - `id Int @id @default(autoincrement())`
     - `firstName String`
     - `lastName String`
     - `email String @unique`
     - `phone String`
     - `address String`
     - `education String`
     - `workExperience String`
     - `cvFileName String`
     - `cvFilePath String`
     - `createdAt DateTime @default(now())`
     - `updatedAt DateTime @updatedAt`

2. Endpoint contract
   - `POST /candidates`
   - Request: `multipart/form-data`
   - Required fields: `firstName`, `lastName`, `email`, `phone`, `address`, `education`, `workExperience`
   - Required file field: `cv`
   - Accepted file formats: PDF + DOCX
   - Max file size: explicit (recommended `5MB`)

3. Validation
   - Required fields cannot be empty or blank.
   - Email format must be valid.
   - File must exist, be allowed type, and respect size limit.
   - Return `400` for invalid input with structured shape:
     - Example: `{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [] } }`

4. Error handling
   - Duplicate email -> `409` with clear message.
   - Internal server or database errors -> `500` without leaking stack traces.
   - Keep centralized error middleware behavior consistent.

5. Success response
   - `201` with confirmation and candidate summary (`id`, `firstName`, `lastName`, `email`, upload metadata, message).

6. Storage and privacy constraints
   - Store uploaded files in backend-controlled folder (`backend/uploads/cvs`).
   - Use generated safe file names to avoid collisions and path traversal.
   - Do not log raw candidate payload with PII.

## Suggested Files
- `backend/prisma/schema.prisma`
- `backend/src/index.ts` (or minimal split into route/controller/middleware)
- `backend/src/tests/app.test.ts` or `backend/src/tests/candidates.test.ts`
- Optional helper files under `backend/src/`

## Acceptance Criteria Mapping
- Data intake and processing -> endpoint persists all required fields.
- Validation -> rejects invalid or missing values.
- CV upload -> accepts only PDF or DOCX.
- Confirmation -> returns success message on create.
- Error handling -> proper user-safe messages and statuses on failure.

## Verification
- `cd backend && npm run prisma:generate`
- `cd backend && npm run build`
- `cd backend && npm run test`

## Definition of Done
- Candidate creation endpoint works and is covered by tests.
- Validation and error behavior are deterministic.
- Backend build and tests pass with no regressions.

# Ticket 2 - Frontend Recruiter Add Candidate Flow (SOLID + Public PDF Files)

## Objective
Build a recruiter-facing UX from the dashboard to add a candidate using a complete, validated form and CV upload, with clear success/error feedback and SOLID-aligned frontend architecture.

## Business Value
Makes candidate intake usable, discoverable, and maintainable while keeping UI concerns decoupled from data and infrastructure concerns.

## In Scope
- Dashboard-visible CTA to add candidate.
- Candidate form with all required fields.
- Client-side validation.
- CV upload input.
- API integration with backend endpoint.
- Success and error messaging.
- Accessibility and responsive behavior.
- SOLID-oriented frontend structure.
- Frontend tests.

## Out of Scope
- Multi-step wizard.
- Candidate search/list/detail views.
- Real autocomplete service integration (only optional extension points).

## Current Repo Context
- `frontend/src/App.tsx` is currently CRA starter.
- Existing tests target "learn react" and must be replaced.
- No dedicated domain/service layers currently exist.

## Target Frontend Architecture (SOLID)
Use small, focused modules:
- `pages`:
  - `RecruiterDashboardPage` (screen composition only)
- `components`:
  - `AddCandidateButton`
  - `CandidateForm`
  - Reusable form-field components if needed
- `services`:
  - `candidateApiService` (HTTP responsibility only)
- `domain`:
  - Candidate input type and validation contracts
- `hooks` (optional):
  - `useCreateCandidate` for orchestrating submit state

SOLID constraints:
- Single responsibility: each component does one UI concern.
- Open/closed: validation and field config should be extendable without rewriting form core.
- Liskov substitution: reusable field components can be swapped safely.
- Interface segregation: UI depends on small props interfaces.
- Dependency inversion: components depend on service interfaces, not direct fetch logic.

## Implementation Requirements
1. Dashboard discoverability
   - Main page must expose a clear CTA/button: "Add Candidate".
   - Action is visible without deep navigation.

2. Form content
   - Required fields:
     - First name
     - Last name
     - Email
     - Phone
     - Address
     - Education
     - Work experience
     - CV file upload
   - Use semantic form elements and labels.

3. Client validation
   - Required fields cannot be empty.
   - Email format must be valid.
   - CV is mandatory.
   - Allowed extensions: `.pdf`, `.docx`.
   - Show field-level errors plus global error when applicable.

4. Submit behavior
   - Build `FormData` and call backend `POST /api/candidates`.
   - Show loading state and disable submit while pending.
   - On `201`, show confirmation success message.
   - On `400`, `409`, `500`, or network failure, show actionable user-friendly message.

5. PDF public-file requirement
   - Backend returns `cvFilePath` that points to frontend public asset path (e.g. `/files/<name>.pdf`) when uploaded file is PDF.
   - Frontend displays a link to the stored PDF after successful creation when path is available.
   - DOCX may not have public preview link; still support upload and confirmation.

6. Accessibility and compatibility
   - Proper `label`/`input` association via `htmlFor`/`id`.
   - Keyboard operability and visible focus.
   - Error messages associated to fields (`aria-invalid`, `aria-describedby` when relevant).
   - Responsive layout for desktop/tablet/mobile.
   - Keep compatibility with existing CRA browserslist.

## Suggested Files
- `frontend/src/App.tsx` (or page bootstrap)
- `frontend/src/App.css` (or component styles)
- `frontend/src/pages/RecruiterDashboardPage.tsx`
- `frontend/src/components/CandidateForm.tsx`
- `frontend/src/components/AddCandidateButton.tsx`
- `frontend/src/services/candidate-api.service.ts`
- `frontend/src/domain/candidate.ts`
- `frontend/src/tests/App.test.tsx` and/or `frontend/src/tests/candidate-form.test.tsx`

## Acceptance Criteria Mapping
- Visible add-candidate option -> dashboard CTA.
- Complete data form -> required inputs and file field rendered.
- Validation -> client errors plus backend error rendering.
- Document upload -> PDF/DOCX selection enabled.
- Confirmation -> success message after submit.
- Error management -> server/network failures shown clearly.
- Accessibility and compatibility -> semantic accessible controls and responsive behavior.
- PDF in public files -> success state includes usable link when PDF uploaded.

## Verification
- `cd frontend && npm run build`
- `cd frontend && npm run test`

## Definition of Done
- Recruiter completes add-candidate flow end-to-end from dashboard.
- Frontend code follows SOLID-style modular structure.
- PDF public-path rendering is supported in success UX.
- Frontend build and tests pass.

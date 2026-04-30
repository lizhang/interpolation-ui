# CLAUDE.md — UI v1 (AWS + Google FILM Animation)

## Goal (v1)
Build a minimal web UI where a user:
1) Selects two keyframe images (Start + End)
2) Enters an email address
3) Clicks Submit
4) UI calls backend to create an upload session / upload URLs which can be used to upload files to s3
5) UI use the upload URLs to upload start Frame and end frame files to S3, then submits a job request (backend queue job)
6) UI shows the returned jobId + success message

No polling in v1.

## Tech Stack
- React + TypeScript (Vite)
- Tailwind CSS
- Networking: fetch
- State: React hooks

## UI Requirements
### Single Page
Route: `/`

Components:
- Title + short description
- File input: Start Frame (required)
- File input: End Frame (required)
- Email input (required)
- Submit button
- Status area (step-by-step):
  - "Creating upload session" → "Submitting job" → "Done"
- On success: show jobId and a “Start Over” button
- On failure: show friendly error + retry

### Validation
- Accept JPG/PNG only
- Max 10MB per file
- Disable Submit until valid (2 files + email)
- Inline validation messages

### UX Rules
- Keep layout simple (centered card)
- Disable inputs while submitting
- Allow user to replace selected files before submit

## Backend server
add configuration for backend API Server url, local will use localhost

## Backend Contract

See [`src/api/api.md`](src/api/api.md).

## Styling

See [`style.md`](style.md) for theme variables, component classes, and styling rules.

## Implementation Rules
- Keep API calls in `src/api/`:
  - `uploads.ts` (createUploadSession)
  - `jobs.ts` (submitJob)
  - `client.ts` (fetch wrapper + error handling)
- Put shared types in `src/types/api.ts`
- TypeScript strict mode; avoid `any`
- Never swallow errors; show user-friendly message and log details to console

## Preferred Repo Structure
- src/
  - api/
    - client.ts
    - uploads.ts
    - jobs.ts
  - components/
    - FileInput.tsx
    - StatusStep.tsx
  - types/
    - api.ts
  - App.tsx
  - main.tsx
  - index.css

## Implementation Order
1) Scaffold Vite React TS + Tailwind
2) Build single-page form + validation + status UI
3) Implement flow:
   a) POST /api/uploads
   b) POST /api/jobs (multipart/form-data with files)
4) Display jobId + reset form
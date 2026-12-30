# ScamSaathi — Detect. Investigate. Protect.

**Sarvam AI Year-End Hackathon submission**

ScamSaathi is an evidence-first scam investigation workspace that helps a user examine suspicious text messages, voice recordings, and documents. It combines a React dashboard with a server-side Node.js/Express backend that brokers four separately consented Sarvam AI integrations: message analysis, multilingual translation, speech-to-text transcription, and document parsing.

> **Project status:** Hackathon demonstration build. Development is complete for the integrated flows and the automated test suite passes, but this project is **not production-ready** and is not intended for public deployment without additional security work. See [Security, Privacy & Responsible AI](#security-privacy--responsible-ai-limitations) and [Limitations](#limitations).

---

## Table of contents

1. [Overview & Problem Statement](#overview--problem-statement)
2. [Solution & Key Features](#solution--key-features)
3. [Architecture & Technology Stack](#architecture--technology-stack)
4. [Sarvam AI Integrations](#sarvam-ai-integrations)
5. [Installation & Local Setup](#installation--local-setup)
6. [Environment Variable Configuration](#environment-variable-configuration)
7. [Frontend & Backend Startup](#frontend--backend-startup)
8. [API Endpoint Reference](#api-endpoint-reference)
9. [Project Structure](#project-structure)
10. [Security, Privacy & Responsible AI Limitations](#security-privacy--responsible-ai-limitations)
11. [Demo Instructions](#demo-instructions)
12. [Screenshots](#screenshots)
13. [Testing & Verification](#testing--verification)
14. [Limitations](#limitations)

---

## Overview & Problem Statement

Scam messages in India arrive as text in multiple languages, as voice notes and calls, and as documents or screenshots. People often have to decide quickly whether a message is credible, and existing tools rarely separate what was actually observed from what an AI or a community claims. False reassurance and false alarm are both harmful.

ScamSaathi addresses this by providing:

- A single workspace to inspect a **message**, **audio recording**, or **document**.
- **Consent-gated Sarvam AI** analysis that explains potential scam indicators cautiously.
- **Evidence lanes** in the results view that keep user-supplied facts, AI-generated analysis, external intelligence, and community claims visibly separate.
- Transparent labels wherever a feature is demonstration-only and backed by synthetic local data rather than a live integration.

The repository was built across phased deliverables with per-phase verification reports under `docs/verification/`.

---

## Solution & Key Features

### Genuine AI-backed workflows

These flows call the ScamSaathi backend, which calls Sarvam AI. Every flow requires separate explicit consent before any data is sent.

| Workflow | What the user does | What actually happens |
|---|---|---|
| **Message analysis** | Enter a suspicious message (up to 2,000 characters by default), choose a language or `auto`, and tick the analysis consent. | The backend calls Sarvam 105B and returns a structured, cautious analysis: summary, observations, potential indicators, recommended precautions, and limitations. |
| **Message translation** | Optionally choose a target language and Mayura options, then tick a separate translation consent. | The backend calls Sarvam Mayura (up to 1,000 characters). The original message is preserved and never replaced. The user can choose whether analysis should use the original or the translated text. |
| **Voice transcription** | Upload a recording in the Message workflow and tick a separate transcription consent. | The backend sends the audio to Sarvam Saaras v4. The user can edit and confirm the transcript, then optionally request analysis of the confirmed transcript with a second, separate consent. |
| **Document parsing** | Upload a PDF or image in the Message workflow, choose content type, and tick a separate document-parsing consent. | The backend submits the file to Sarvam Vision Document AI, polls the job, and returns extracted text and layout blocks. The user can edit and confirm the extracted text, then optionally request analysis of the confirmed text with a separate consent. |

### Evidence-lane results

The results screen presents four distinct lanes:

- **Observed Facts** — the text the user supplied, shown as user evidence.
- **Analytical Observations (AI-Generated)** — unverified model output, clearly labelled as AI-generated.
- **External Verified Intelligence** — explicitly shown as **not checked**; no registry, advisory, bank, government, or threat-intelligence source is queried.
- **Unverified Community Claims** — explicitly shown as **not connected** for live analysis.

Sarvam 105B does not assign a final risk classification or confidence score, and the backend rejects unexpected model fields such as risk or confidence values.

### Dashboard and supporting screens

The authenticated shell also contains Overview, Threat Intelligence, Community Reports, Scam Alerts, Investigation History, Notifications, Analytics, Admin Moderation, Settings, and the authentication pages (Login, Register, Forgot Password, Verify Email, Reset Password).

**Important distinction:** these supporting screens, plus the URL, Phone, and Email investigation modes, are **frontend-only demonstration features** backed by synthetic fixture data. They do not call live backend or external services. The UI labels them as demonstration/preview content.

### Privacy-oriented workflow design

- Attachments added in the Evidence Attachments panel are **not uploaded** and are not sent for AI analysis.
- AI inputs, translations, transcripts, extracted document text, and results are held in browser tab memory only; they are not written to URL parameters, React Router history state, `localStorage`, or `sessionStorage`.
- Backend request logging records metadata only (request ID, method, path, status, duration), not messages, audio, documents, transcripts, or model output.
- Long-lived client storage is limited to the synthetic demonstration session (only when "Remember me" is selected).

---

## Architecture & Technology Stack

### Request flow

```mermaid
flowchart LR
    U["Browser: React SPA"] -->|"JSON / multipart (consent included)"| B["ScamSaathi Backend: Express 5"]
    B -->|"api-subscription-key (server-side only)"| S["Sarvam AI API"]
    U -.->|"read-only demo fixtures"| D["Local synthetic data"]
```

- The browser **never** calls Sarvam directly and **never** receives the Sarvam API key.
- All AI traffic goes through the Express backend at `http://localhost:8787` by default.
- Consent is enforced twice: in the UI before a request is made and at the backend with strict request schemas.
- Uploaded audio and documents are written briefly to OS temp directories under random names and deleted after success, failure, timeout, or client disconnect.
- No database or persistent storage layer exists; the backend is stateless.

### Technology stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript 5.9, Vite 7, Tailwind CSS 3.4, React Router DOM 7, React Hook Form, Zod 4, Zustand, Lucide React, Recharts |
| **Backend** | Node.js 20.12+, TypeScript 5.9, Express 5, Zod 4, Multer 2 |
| **Sarvam AI** | Sarvam 105B (`sarvam-105b`), Mayura (`mayura:v1`), Saaras v4 (`saaras:v4`), Vision Document AI (`sarvam-vision-v1`) |
| **Testing** | Node.js built-in test runner (`node:test`) with local mock Sarvam HTTP servers; Playwright-based verification scripts in `scripts/` |
| **Design reference** | HTML mockups in `stitch_scamsaathi_cyber_defense_platform/` |

---

## Sarvam AI Integrations

All four integrations are implemented in `server/src/services/sarvam.service.ts`. The backend sends the API key in the `api-subscription-key` header, validates provider responses with strict Zod schemas, applies per-attempt timeouts, retries only transient upstream statuses (429, 500, 502, 503) with bounded exponential backoff, and maps failures to safe error codes.

| Integration | Model (server-selected) | Sarvam endpoint | Actual responsibility | Scope and limits |
|---|---|---|---|---|
| **Message analysis** | `sarvam-105b` (configurable through `SARVAM_MODEL`) | `POST /v2/chat/completions` | Returns structured analytical observations about possible scam indicators in a message. Treats the message as untrusted data and is instructed not to act as a verifier or assign final verdicts. | Up to `MAX_MESSAGE_LENGTH` characters (default 2,000). Output is unverified and may be wrong. No external verification is performed. |
| **Translation** | `mayura:v1` (fixed server-side) | `POST /translate` | Translates text between the 11 languages supported by Mayura. Text conversion only; it does not judge fraud. | Input up to 1,000 characters. Source can be `auto` or a supported code; target must be one of `bn-IN`, `en-IN`, `gu-IN`, `hi-IN`, `kn-IN`, `ml-IN`, `mr-IN`, `od-IN`, `pa-IN`, `ta-IN`, `te-IN`. Modes: `formal`, `modern-colloquial`, `classic-colloquial`, `code-mixed`; output script and numerals options are supported. Other languages are rejected rather than silently routed to another model. |
| **Speech-to-text** | `saaras:v4` | `POST /speech-to-text` | Transcribes an uploaded audio clip. It does not detect scams or modify the recording. | Mode is fixed to `transcribe`. Application formats: WAV, MP3, AAC, AIFF, OGG/Opus, FLAC, M4A/MP4, AMR, WMA, WebM. Size cap 25 MiB (`MAX_AUDIO_SIZE_BYTES`). 30-second limit: WAV duration is checked server-side from the RIFF header; for other formats the provider rejects over-length audio. |
| **Document parsing** | `sarvam-vision-v1` | `POST /doc-ai/v1/job/parse`, `GET /doc-ai/v1/job/{job_id}/status`, `GET /doc-ai/v1/job/{job_id}/results?format=json` | Extracts text and layout blocks from uploaded documents as an asynchronous job. It does not verify authenticity, payments, senders, or URLs. | Application formats: PDF, JPEG/JPG, PNG, TIFF/TIF (DOCX and ZIP are intentionally not supported). Up to 20 MiB per file and 20 pages per PDF. `content_type` is required (`printed`, `handwritten`, or `mixed`); `language` is optional. |

### Integration verification status

Per the tracked final QA documentation (`FINAL_VISUAL_QA_REPORT.md` and `FINAL_SCREENSHOT_INDEX.md`, dated 2026-12-29), real Sarvam flows were exercised for translation, message analysis, document parsing (`tables.pdf`), and audio transcription (`spoken-en-speech.wav`), with typecheck, production build, 203 backend tests, and desktop/tablet/mobile checks passing. No backend integration code changed after commit `8380ba5`; the latest commit only contains UI polish and QA evidence.

The local backend suite (203 tests at the time of writing) uses a **mock** Sarvam server and requires no API key. It was re-run while preparing this README and passed 203/203. No live provider calls were made during this README update, and live output quality, latency, and quota behaviour depend on the reader's own Sarvam account.

### Sarvam functionality not implemented in this build

- No other Sarvam products or endpoints are integrated (for example, text-to-speech, speech translation modes, Sarvam Translate `sarvam-translate:v1`, or DOCX/ZIP document parsing).
- Saaras is used only in `transcribe` mode; other modes and speaker diarization are not exposed.
- Browser code cannot choose the Sarvam model, endpoint, or API key; provider base URL and model are server configuration only.
- External link, phone-number, email-sender, registry, bank, government, or threat-intelligence lookups are **not implemented**.
- Missing `SARVAM_API_KEY` produces a safe `503 MISSING_API_CONFIGURATION` response on AI routes; the health route still works. Provider authentication failures, exhausted credits, timeouts, and malformed provider responses are mapped to safe error envelopes. Earlier `PROVIDER_UNAVAILABLE` failures during upload integration are covered by regression tests.

---

## Installation & Local Setup

### Prerequisites

- **Node.js 20.12 or newer** (required for built-in `fetch` and `process.loadEnvFile`; the repository QA reports used Node v24.19.0)
- **npm**
- A Sarvam API subscription key only if you want live AI responses (the app and mock test suite start without one)

### Install dependencies

Run these from the repository root. The frontend and backend are separate npm projects.

```powershell
# Backend
cd server
npm install

# Frontend (back in the repository root)
cd ..
npm install
```

### Create local environment files

Copy the placeholder templates and edit locally. Never commit `.env` files.

```powershell
# Backend template (required for live AI)
cd server
Copy-Item .env.example .env

# Frontend template (optional)
cd ..
Copy-Item .env.example .env
```

On macOS/Linux use `cp .env.example .env` in the same locations.

---

## Environment Variable Configuration

All values below are placeholders or documented defaults. **Do not place real credentials in this README, in `VITE_*` variables, or in source control.**

### Backend — `server/.env`

| Variable | Placeholder / default | Required | Purpose |
|---|---|---|---|
| `SARVAM_API_KEY` | `replace-with-your-sarvam-api-key` | Yes for live AI | Server-side Sarvam subscription key. Leave as placeholder or empty to run in an unconfigured mode. |
| `SARVAM_BASE_URL` | `https://api.sarvam.ai` | No | Sarvam API base URL. Tests or local mocks may override it. |
| `SARVAM_MODEL` | `sarvam-105b` | No | Model used for message analysis. Set server-side only. |
| `SARVAM_TIMEOUT_MS` | `30000` | No | Per-attempt upstream timeout in milliseconds (1000–120000). |
| `SARVAM_MAX_RETRIES` | `2` | No | Retries for transient upstream statuses (0–5). |
| `SARVAM_RETRY_BASE_DELAY_MS` | `500` | No | Base delay for exponential backoff (0–10000). |
| `PORT` | `8787` | No | Backend listen port. |
| `CORS_ORIGIN` | `http://localhost:5173,http://localhost:4173` | No | Comma-separated exact browser origins allowed. |
| `MAX_MESSAGE_LENGTH` | `2000` | No | Maximum message length accepted by message analysis. |
| `MAX_AUDIO_SIZE_BYTES` | `26214400` (25 MiB) | No | Maximum accepted audio upload size. Supported by `env.ts` but not listed in `server/.env.example`. |
| `MAX_DOCUMENT_SIZE_BYTES` | `20971520` (20 MiB) | No | Maximum accepted document upload size. |
| `REQUEST_BODY_LIMIT_BYTES` | `16384` | No | Express JSON body limit in bytes (1024–1048576). |
| `RATE_LIMIT_WINDOW_MS` | `60000` | No | In-memory rate-limit window in milliseconds. |
| `RATE_LIMIT_MAX` | `20` | No | Maximum AI-endpoint requests per IP per window (shared across all AI routes). |

Example local `server/.env` (placeholders only):

```dotenv
SARVAM_API_KEY=replace-with-your-sarvam-api-key
SARVAM_BASE_URL=https://api.sarvam.ai
SARVAM_MODEL=sarvam-105b
SARVAM_TIMEOUT_MS=30000
SARVAM_MAX_RETRIES=2
SARVAM_RETRY_BASE_DELAY_MS=500
PORT=8787
CORS_ORIGIN=http://localhost:5173,http://localhost:4173
MAX_MESSAGE_LENGTH=2000
REQUEST_BODY_LIMIT_BYTES=16384
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX=20
```

The backend loads `server/.env` with Node's built-in loader. Process environment variables still apply.

### Frontend — `.env` (repository root, optional)

| Variable | Placeholder / default | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8787` | Base URL of the ScamSaathi backend used by browser API clients. Read at build/dev time by Vite. |

```dotenv
VITE_API_BASE_URL=http://localhost:8787
```

`VITE_API_BASE_URL` is non-secret. Because Vite exposes every `VITE_*` value to browser JavaScript, **never** place a Sarvam key or any secret in a `VITE_*` variable.

If you change the frontend dev/preview port, add that exact origin to `CORS_ORIGIN` in `server/.env`.

---

## Frontend & Backend Startup

Use two terminals.

### 1. Start the backend

```powershell
cd server
npm run dev
```

`npm run dev` compiles TypeScript and starts the server (`npm run build && node dist/src/server.js`). It does not hot-reload; restart after backend edits.

Alternative production-style start:

```powershell
cd server
npm run build
npm start
```

Health check:

```powershell
Invoke-RestMethod http://localhost:8787/api/health
```

Expected:

```json
{ "status": "ok", "service": "scamsaathi-api" }
```

Without a configured `SARVAM_API_KEY`, the server still starts and `/api/health` returns 200, while AI routes return `503` with `MISSING_API_CONFIGURATION`.

### 2. Start the frontend

In a second terminal, from the repository root:

```powershell
npm run dev
```

Open `http://localhost:5173`.

### Frontend production build / preview

```powershell
npm run build
npm run preview -- --port 4173 --strictPort
```

Open `http://localhost:4173`. The default `CORS_ORIGIN` already allows port `4173`.

---

## API Endpoint Reference

Base URL: `http://localhost:8787` (configurable with `PORT`).

- Every response carries an `X-Request-Id` header that matches the response body's `requestId`.
- All AI routes share one in-memory per-IP rate limiter (`429 RATE_LIMIT_EXCEEDED` with `Retry-After`).
- Request bodies are validated with strict Zod schemas; unexpected fields (including client-supplied `apiKey` or `model`) are rejected.
- Raw inputs are never echoed in error responses, and stack traces are never returned.

### Common error envelope

```json
{
  "success": false,
  "requestId": "<request-uuid>",
  "error": {
    "code": "<ERROR_CODE>",
    "message": "<safe message>"
  }
}
```

| HTTP | `error.code` | Meaning |
|---|---|---|
| 400 | Route-specific validation codes (see endpoint sections) | Invalid input, missing/invalid consent, unsupported language or file type, too long |
| 403 | `FORBIDDEN` | Browser `Origin` not in `CORS_ORIGIN` allowlist |
| 404 | `NOT_FOUND` | Unknown route |
| 413 | `PAYLOAD_TOO_LARGE`, `TRANSCRIPTION_TOO_LARGE`, `DOCUMENT_TOO_LARGE` | JSON body or upload exceeds its limit |
| 429 | `RATE_LIMIT_EXCEEDED` | Shared per-IP AI rate limit hit; `Retry-After` header is set |
| 502 | `PROVIDER_AUTHENTICATION_FAILED` | Sarvam returned 401/403; not retried |
| 502 | `INSUFFICIENT_PROVIDER_CREDITS` | Sarvam returned 402; not retried |
| 502 | `INVALID_PROVIDER_RESPONSE` | Sarvam returned malformed or schema-invalid data |
| 503 | `MISSING_API_CONFIGURATION` | `SARVAM_API_KEY` is not configured on the server |
| 503 | `PROVIDER_UNAVAILABLE` | Sarvam returned 429/500/502/503 after bounded retries, another non-retryable upstream error, or a network failure |
| 504 | `PROVIDER_TIMEOUT` | Per-attempt upstream timeout; not retried |
| 500 | `INTERNAL_ERROR` | Unexpected server error; internal details are not exposed |

### `GET /api/health`

No request body. Response `200`:

```json
{ "status": "ok", "service": "scamsaathi-api" }
```

---

### `POST /api/ai/analyze-message`

`Content-Type: application/json`

Request:

```json
{
  "message": "<suspicious message text>",
  "language": "auto",
  "consent": true
}
```

- `message`: required, non-empty after trimming, max `MAX_MESSAGE_LENGTH` characters (default 2,000).
- `language`: required; one of `auto`, `hi-IN`, `bn-IN`, `ta-IN`, `te-IN`, `gu-IN`, `kn-IN`, `ml-IN`, `mr-IN`, `pa-IN`, `od-IN`, `en-IN`.
- `consent`: must be `true`; missing/false returns `400 CONSENT_REQUIRED`.
- Other validation failures return `400 INVALID_INPUT`.

Success `200`:

```json
{
  "success": true,
  "requestId": "<request-uuid>",
  "analysis": {
    "summary": "<summary>",
    "observations": [
      { "title": "<title>", "explanation": "<explanation>", "evidence": "<evidence>" }
    ],
    "potential_indicators": [
      { "label": "<label>", "explanation": "<explanation>", "message_excerpt": "<excerpt>" }
    ],
    "recommended_precautions": ["<precaution>"],
    "limitations": ["<limitation>"]
  },
  "metadata": {
    "provider": "Sarvam",
    "model": "sarvam-105b",
    "aiGenerated": true
  }
}
```

---

### `POST /api/ai/translate-message`

`Content-Type: application/json`

Request:

```json
{
  "input": "<message text to translate>",
  "sourceLanguage": "auto",
  "targetLanguage": "en-IN",
  "mode": "formal",
  "outputScript": null,
  "numeralsFormat": "international",
  "consent": true
}
```

- `input`: required, non-empty after trimming, max 1,000 characters.
- `sourceLanguage`: required; `auto` or one of the 11 Mayura languages.
- `targetLanguage`: required; one of `bn-IN`, `en-IN`, `gu-IN`, `hi-IN`, `kn-IN`, `ml-IN`, `mr-IN`, `od-IN`, `pa-IN`, `ta-IN`, `te-IN` (`auto` is not accepted as a target).
- `mode`: optional; `formal` (default), `modern-colloquial`, `classic-colloquial`, `code-mixed`.
- `outputScript`: optional; `null` (default), `roman`, `fully-native`, `spoken-form-in-native`.
- `numeralsFormat`: optional; `international` (default) or `native`.
- `consent`: must be `true`; missing/false returns `400 TRANSLATION_CONSENT_REQUIRED`.

Route-specific `400` codes: `TRANSLATION_INVALID_INPUT`, `TRANSLATION_CONSENT_REQUIRED`, `TRANSLATION_TOO_LONG`, `TRANSLATION_UNSUPPORTED_LANGUAGE`.

Success `200`:

```json
{
  "success": true,
  "requestId": "<request-uuid>",
  "translation": {
    "originalText": "<original input>",
    "translatedText": "<translated text>",
    "sourceLanguage": "hi-IN",
    "targetLanguage": "en-IN"
  },
  "metadata": {
    "provider": "Sarvam",
    "model": "mayura:v1",
    "aiGenerated": true
  }
}
```

---

### `POST /api/ai/transcribe-audio`

`Content-Type: multipart/form-data`

Form fields:

| Field | Required | Value |
|---|---|---|
| `audio` | Yes | One audio file (WAV, MP3, AAC, AIFF, OGG/Opus, FLAC, M4A/MP4, AMR, WMA, WebM) |
| `consent` | Yes | `"true"` |

- Missing/false consent returns `400 TRANSCRIPTION_CONSENT_REQUIRED`.
- File extension, declared MIME type, and file signature are checked before the provider is called.
- Maximum size is `MAX_AUDIO_SIZE_BYTES` (default 25 MiB); oversize returns `413 TRANSCRIPTION_TOO_LARGE`.
- WAV files longer than 30 seconds are rejected with `400 TRANSCRIPTION_TOO_LONG`. For other formats, duration is not parsed server-side; the provider enforces its 30-second limit and rejections are mapped to a safe transcription error.
- Other `400` codes: `TRANSCRIPTION_INVALID_INPUT`, `TRANSCRIPTION_UNSUPPORTED_FORMAT`.
- Temporary upload files are removed after every outcome.

Success `200`:

```json
{
  "success": true,
  "requestId": "<request-uuid>",
  "transcription": {
    "transcript": "<transcript text>",
    "languageCode": "en-IN",
    "languageProbability": 0.98,
    "requestId": "<sarvam-request-reference-or-null>"
  },
  "metadata": {
    "provider": "Sarvam",
    "model": "saaras:v4",
    "aiGenerated": true
  }
}
```

`languageCode`, `languageProbability`, and the provider `requestId` may be `null` depending on provider output.

---

### `POST /api/ai/parse-document`

`Content-Type: multipart/form-data`

Form fields:

| Field | Required | Value |
|---|---|---|
| `file` | Yes | One document: PDF, JPEG/JPG, PNG, or TIFF/TIF |
| `consent` | Yes | `"true"` |
| `content_type` | Yes | `printed`, `handwritten`, or `mixed` |
| `language` | No | BCP-47 code such as `en-IN` or `hi-IN`; omitted uses the provider default |

- Missing/false consent returns `400 DOCUMENT_CONSENT_REQUIRED`.
- Format, declared MIME type, and magic bytes are validated; PDF page count is read from the PDF structure.
- Maximum file size is `MAX_DOCUMENT_SIZE_BYTES` (default 20 MiB); oversize returns `413 DOCUMENT_TOO_LARGE`.
- PDFs longer than 20 pages return `400 DOCUMENT_TOO_LONG`; damaged, encrypted, or unreadable PDFs return `400 DOCUMENT_INVALID_INPUT`; unsupported or mismatched files return `400 DOCUMENT_UNSUPPORTED_FORMAT`.
- DOCX and ZIP are not accepted by this application.
- Temporary upload files are removed after every outcome.

Success `201`:

```json
{
  "success": true,
  "requestId": "<request-uuid>",
  "document": {
    "jobId": "<sarvam-job-uuid>",
    "status": "pending",
    "runId": "<sarvam-run-reference>"
  },
  "metadata": {
    "provider": "Sarvam",
    "model": "sarvam-vision-v1",
    "aiGenerated": true
  }
}
```

---

### `GET /api/ai/parse-document/:jobId/status`

Polls the Sarvam job status. `jobId` must be a UUID; any other value returns `400 DOCUMENT_INVALID_INPUT` without calling Sarvam.

Success `200`:

```json
{
  "success": true,
  "requestId": "<request-uuid>",
  "document": {
    "jobId": "<sarvam-job-uuid>",
    "status": "pending",
    "usage": {
      "pagesTotal": 3,
      "pagesProcessed": 0,
      "pagesSucceeded": 0,
      "pagesFailed": 0
    },
    "createdAt": "<provider timestamp>",
    "updatedAt": "<provider timestamp>",
    "pipeline": "<pipeline name or null>",
    "documents": [
      { "status": "pending", "filename": "document.pdf", "language": "en-IN" }
    ]
  },
  "metadata": {
    "provider": "Sarvam",
    "model": "sarvam-vision-v1",
    "aiGenerated": true
  }
}
```

Statuses returned by Sarvam include `pending`, `running`, `completed`, `partially_completed`, `failed`, and `rejected`. `usage` and `documents` may be `null`; document entries may include an `error` object with `code`, `message`, and `retryable`. The frontend polls with backoff, up to 30 attempts, capped at a 10-second interval.

### `GET /api/ai/parse-document/:jobId/results`

Retrieves validated results for a finished job. Only valid after a terminal status; requesting results too early is mapped to a safe provider error. `jobId` must be a UUID.

Success `200`:

```json
{
  "success": true,
  "requestId": "<request-uuid>",
  "document": {
    "jobId": "<sarvam-job-uuid>",
    "status": "completed",
    "usage": {
      "pagesTotal": 3,
      "pagesProcessed": 3,
      "pagesSucceeded": 3,
      "pagesFailed": 0
    },
    "documents": [
      {
        "filename": "document.pdf",
        "pageCount": 3,
        "language": "en-IN",
        "status": "completed",
        "partial": false,
        "warnings": [],
        "pages": [
          {
            "pageNum": 1,
            "status": "completed",
            "imageWidth": 1240,
            "imageHeight": 1754,
            "blocks": [
              {
                "blockId": "<block id>",
                "text": "<extracted text>",
                "layoutTag": "<provider layout tag or null>",
                "readingOrder": 1,
                "coordinates": { "x1": 0, "y1": 0, "x2": 0, "y2": 0 },
                "bboxNorm": [0, 0, 1, 1]
              }
            ]
          }
        ]
      }
    ]
  },
  "metadata": {
    "provider": "Sarvam",
    "model": "sarvam-vision-v1",
    "aiGenerated": true
  }
}
```

Block text is rendered by the frontend as plain text or as a sanitized table structure; raw provider HTML is never injected into the page.

---

## Project Structure

```text
.
├── src/                              React 19 + TypeScript frontend
│   ├── components/                   UI primitives, layout shell, form controls
│   ├── data/                         Demo fixtures and AI result copy
│   ├── features/                     Feature UI for investigations, results, reports, alerts, settings
│   ├── hooks/                        Small React hooks
│   ├── layouts/                      Authenticated and auth layouts
│   ├── lib/                          API clients, validation, redaction, demo session, in-memory session
│   ├── pages/                        Route-level screens
│   ├── routes/                       Protected/guest route guards
│   ├── store/                        Zustand stores (auth demo session, notifications, settings)
│   ├── styles/                       Tailwind entry CSS
│   ├── types/                        Shared TypeScript types
│   ├── App.tsx                       Route table
│   └── main.tsx                      App entry
├── server/                           Independent Node.js/TypeScript backend
│   ├── src/
│   │   ├── config/env.ts             Validated environment configuration
│   │   ├── controllers/              Request handlers (analysis, translation, transcription, document)
│   │   ├── middleware/               CORS, rate limit, request ID, temp upload, error handling
│   │   ├── routes/                   Health and AI route registration
│   │   ├── schemas/                  Request/response Zod schemas and provider limits
│   │   ├── services/                 sarvam.service.ts + orchestration services
│   │   ├── utils/                    Metadata-only logger, safe error types
│   │   ├── app.ts                    Express app assembly
│   │   └── server.ts                 Startup and graceful shutdown
│   ├── tests/                        15 node:test files using local mock Sarvam servers
│   ├── .env.example                  Placeholder-only backend environment template
│   └── package.json
├── docs/verification/                Per-phase verification reports and evidence (phase-02 ... phase-23)
├── scripts/                          Phase/browser verification scripts (verify-phase*.mjs)
├── test-fixtures/                    Synthetic inputs and tracked screenshots
│   └── screenshots-final/            Final desktop, tablet, and mobile captures
├── stitch_scamsaathi_cyber_defense_platform/  Design reference HTML and mockups
├── FINAL_SCREENSHOT_INDEX.md         Final screenshot inventory and artifact list
├── FINAL_VISUAL_QA_REPORT.md         Final visual and functional QA report
├── .env.example                      Frontend environment template
├── package.json                      Frontend scripts and dependencies
└── vite.config.ts                    Vite config with @ alias to src/
```

The frontend typechecks, builds, and runs independently of the backend; without a running backend, demo screens and synthetic previews still render, while AI actions show connection errors.

---

## Security, Privacy & Responsible AI Limitations

### What is implemented

- **Server-side secret handling** — `SARVAM_API_KEY` exists only in the backend environment. It is never sent to the browser, logged, or returned in responses. Frontend code contains no Sarvam endpoint calls or keys.
- **Explicit per-feature consent** — Analysis, translation, transcription, and document parsing each require their own consent flag in the UI and in the backend request schema. Enabling one does not enable another.
- **Strict input validation** — Zod schemas reject unexpected fields and client-supplied model/API-key fields. Uploads are checked by extension, declared MIME type, and file signature, with size limits and PDF page limits. Multer stores uploads under random names in OS temp directories; cleanup runs on success, failure, timeout, disconnect, and malformed upload.
- **Safe provider handling** — Per-attempt timeouts, bounded retries only for transient statuses, strict provider-response validation, and sanitized error envelopes. Upstream error bodies and stack traces are never forwarded.
- **No raw-data logging** — Request logs contain request ID, method, path, status, and duration only. Raw messages, translations, transcripts, document text, and audio are not logged. Responses and logs are covered by backend tests.
- **CORS allowlist and request limits** — Browser origins must match `CORS_ORIGIN`; JSON bodies and uploads are size-limited; AI routes share an in-memory per-IP rate limiter.
- **Memory-only investigation content** — Message text, translations, transcripts, extracted document text, and results live in component/session memory only and are cleared when the results page is left or the tab is reloaded. They are not stored in URLs, history state, `localStorage`, or `sessionStorage`.
- **Synthetic demo session** — "Sign in" derives a synthetic demo identity from the email local part (display name plus `@demo-workspace.scamsaathi` address) that seeds the shared Profile Settings store. If "Remember me" is checked, only that synthetic demo identity and timestamp are stored under `scamsaathi.demo-session.v1`. Raw entered emails, passwords, and real credentials are never persisted. This is not real authentication or a security boundary.
- **Best-effort output masking** — AI-generated result text is rendered as plain text and the frontend applies best-effort masking to URLs, emails, phone numbers, and long digit runs in certain views. This is not an anonymisation guarantee, and the user's original submitted evidence is shown back to them as Observed Facts.
- **Attachments stay local** — Files added to the Evidence Attachments panel are not uploaded or analysed.
- **No raw HTML injection** — Document tables are rendered through React elements rather than `dangerouslySetInnerHTML`; provider text is treated as data.

### Responsible AI limitations

- Sarvam 105B output is **unverified analytical assistance**, not proof of fraud, a risk verdict, or verified intelligence. It may be incomplete, inaccurate, or biased. The model is instructed to acknowledge uncertainty and avoid final classifications, and the backend rejects unexpected fields such as risk or confidence scores.
- **No external verification is performed.** Sender identities, links, phone numbers, bank accounts, companies, government bodies, registries, advisories, and community reports are not checked.
- **Translation is text conversion only** and can introduce errors; translated analysis is clearly labelled as being based on translated text, and the original message is preserved. Transcription and OCR/document extraction can also contain errors — users can edit and confirm text before any further analysis.
- **Prompt-injection resistance is best-effort.** The analysis prompt treats message content strictly as untrusted data, but model behaviour cannot be guaranteed.
- **Sarvam is a third-party processor.** When a user consents, selected text, audio, or document content is sent to Sarvam through the backend and is subject to Sarvam's own terms and data-retention practices. ScamSaathi does not redact message/audio/document content before sending it; UI copy states this.

### Not production-ready

- **No real authentication or authorization.** All sign-in, registration, password reset, email verification, profile, and admin screens are client-side demonstrations. There is no session security, RBAC, or account store.
- **No persistence.** There is no database; investigations, history, alerts, reports, and settings shown in supporting screens are local demo fixtures and are lost on reload.
- **Single-instance rate limiting.** The per-IP limiter is in memory and resets on restart; it does not coordinate across instances.
- **No deployment hardening.** Do not expose the backend or frontend publicly without adding real authentication, secret management, HTTPS, durable/auditable logging policy, distributed rate limiting, and a privacy/legal review.
- **Demo-only modules** are not backed by live services: URL, Phone, and Email investigation modes; Threat Intelligence; Community Reports; Scam Alerts; Analytics; Notifications; Admin Moderation; Settings persistence.

---

## Demo Instructions

### Before the demo

1. Install dependencies for the root frontend and `server/`.
2. Create `server/.env` from `server/.env.example` and set `SARVAM_API_KEY` to a valid key with available credits.
3. Start the backend: `cd server; npm run dev` (health check at `http://localhost:8787/api/health`).
4. Start the frontend from the repository root: `npm run dev`.
5. Open `http://localhost:5173`.

### Suggested walkthrough

1. **Sign in.** Enter any valid email address and any non-empty password **other than** the reserved reject password `wrong-password` (which intentionally reproduces the invalid-login error state). The demo derives a synthetic display name and `@demo-workspace.scamsaathi` address from the email local part; the raw email and password are not stored. "Remember me" optionally keeps the synthetic demo session across reloads. Authentication is simulated; no account is created or verified.
2. **Open New Investigation → Message.**
3. **Text message demo**
   - Paste a suspicious message (for example a payment or OTP request; do not use real victim data).
   - Optionally open the translation section, choose a target language, tick the separate translation consent, and translate. Note that the original message remains unchanged and you can choose whether analysis uses the original or translated text.
   - Tick the analysis consent (read the panel describing what is sent to Sarvam 105B) and run the analysis.
   - Review the AI-generated summary, observations, indicators, precautions, limitations, and the four evidence lanes. Note that External Verified Intelligence and Unverified Community Claims are explicitly marked not checked/not connected, and no final risk verdict is assigned.
4. **Audio demo**
   - In the Message workflow with no text analysis pending, choose a short audio clip (under 30 seconds; WAV, MP3, M4A, and other listed formats).
   - Tick the transcription consent and transcribe. Edit/confirm the transcript if desired, then optionally tick a new analysis consent to send the confirmed transcript to Sarvam 105B.
5. **Document demo**
   - Choose a PDF or image (for example a synthetic bank statement or invoice, up to 20 MB and 20 pages for PDFs), choose content type (printed/handwritten/mixed), and tick the parsing consent.
   - Watch the job poll to completion and inspect the extracted pages, layout text, and rendered tables. Edit/confirm text, then optionally consent to analysis of the confirmed text.
6. **What not to expect live:** URL, Phone, and Email modes open clearly labelled synthetic previews without any network or AI call. Threat Intelligence, Community Reports, Scam Alerts, Analytics, Notifications, Admin Moderation, and Settings are local demo screens.
7. **Privacy check (optional):** after running AI flows, confirm that message/translation/transcript/document content does not appear in the browser URL, history state, or browser storage, and that leaving the results page clears the in-memory result.

### Demo failure modes to know

- `MISSING_API_CONFIGURATION` (503) means the backend started without `SARVAM_API_KEY`.
- `INSUFFICIENT_PROVIDER_CREDITS` or `PROVIDER_AUTHENTICATION_FAILED` means the key has no usable credits or is invalid.
- `RATE_LIMIT_EXCEEDED` means the shared per-IP limit (default 20 requests per minute) was reached; wait for the `Retry-After` interval.
- `PROVIDER_TIMEOUT` / `PROVIDER_UNAVAILABLE` are transient provider failures with safe messages; retry after a short wait.
- `DOCUMENT_TOO_LONG`, `DOCUMENT_TOO_LARGE`, `TRANSCRIPTION_TOO_LONG`, and unsupported-format errors are enforced locally before/around provider calls; use a smaller or supported synthetic file.

---

## Screenshots

All images below are existing repository captures from the running application, stored under `test-fixtures/screenshots-final/`. The full inventory (desktop 1440×900, tablet 768×1024, mobile 390×844) is documented in `FINAL_SCREENSHOT_INDEX.md`.

### Overview

![ScamSaathi overview dashboard](test-fixtures/screenshots-final/desktop/route-overview.png)

### New Investigation workspace

![New Investigation form](test-fixtures/screenshots-final/desktop/route-new_investigation.png)

### Message AI analysis results

![AI message analysis results with evidence lanes](test-fixtures/screenshots-final/desktop/message-analysis.png)

### Message translation result

![Sarvam Mayura translation result](test-fixtures/screenshots-final/desktop/state-translation-result.png)

### Audio transcription result

![Sarvam Saaras audio transcription result](test-fixtures/screenshots-final/desktop/audio-transcribe.png)

### Document parsing with table extraction

![Sarvam Vision document parsing result with table](test-fixtures/screenshots-final/desktop/document-table-parse.png)

### Mobile — Message workflow

<img src="test-fixtures/screenshots-final/mobile/state-message-tab.png" alt="Message workflow at mobile width" width="320" />

More captures: `test-fixtures/screenshots-final/desktop/`, `.../tablet/`, `.../mobile/`, and historical verification captures under `docs/verification/`.

---

## Testing & Verification

### Backend test suite (mock Sarvam upstream; no API key required)

```powershell
cd server
npm run typecheck
npm test
```

`npm test` builds the backend and runs 15 test files via Node's test runner. At the time of this README update the result was **203 pass, 0 fail**. Tests cover request/response validation, consent boundaries, provider error mapping, retry/timeout behaviour, upload signature/MIME/size/page/duration validation, temp-file cleanup, CORS, body limits, rate limiting, log/response leakage checks, and upload byte-integrity regressions against local mock Sarvam servers.

### Frontend checks

```powershell
npm run typecheck
npm run build
```

Both passed during this README update (`tsc -b` clean; production build completes with only a non-blocking chunk-size warning, as recorded in `FINAL_VISUAL_QA_REPORT.md`).

### Live Sarvam API testing

Live provider verification is **not** part of the automated mock suite and requires your own `SARVAM_API_KEY` in `server/.env`. The tracked final QA documentation (`FINAL_VISUAL_QA_REPORT.md` and `FINAL_SCREENSHOT_INDEX.md`, dated 2026-12-29) records live exercises for translation, message analysis, document parsing, and audio transcription; live output quality, latency, and quota behaviour depend on your own key. Earlier phase reports under `docs/verification/` and `server/README.md` may describe earlier states before those checks; the final QA documentation is the most recent tracked reference.

### Browser / phase verification scripts

`scripts/verify-phase*.mjs` are phase-level browser verification harnesses used during development. They are retained as evidence tooling and are not required to run the application or the backend test suite.

### Documentation checks

- All screenshot paths referenced in this README were verified to exist in the repository.
- No source code was modified as part of the README update.
- The backend suite (203 tests) and both typechecks were re-run after inspection and passed.

---

## Limitations

- Not production-ready; no real authentication, RBAC, or persistent storage.
- The rate limiter is in-memory, per backend instance, and resets on restart.
- All investigation content and results are tab-memory only and disappear on reload; only the synthetic demo session can persist if "Remember me" is chosen.
- Frontend-only demo modules (URL/Phone/Email modes, Threat Intelligence, Community Reports, Scam Alerts, Analytics, Notifications, Admin Moderation, Settings) use synthetic fixtures and are not live services.
- Sarvam 105B analysis is unverified and may be wrong; it does not verify identities, links, or external sources and does not assign final risk classifications.
- Translation covers only Mayura's 11 languages; other languages are rejected. Mayura input is limited to 1,000 characters.
- Audio: application-side duration checks are exact only for WAV; other formats rely on provider rejection beyond 30 seconds. Maximum upload size 25 MiB.
- Documents: PDF, JPEG/JPG, PNG, and TIFF/TIF only; maximum 20 MiB and 20 PDF pages; damaged or password-protected PDFs may be rejected. DOCX and ZIP are not supported.
- The live Sarvam integrations depend on provider availability, credits, and the reader's API key; output quality and latency have not been independently benchmarked here.
- No license file is included in this repository; add one before redistribution.

---

## Evidence and Reference Documents

- [`FINAL_SCREENSHOT_INDEX.md`](FINAL_SCREENSHOT_INDEX.md) — final desktop, tablet, and mobile screenshot inventory and artifact list
- [`FINAL_VISUAL_QA_REPORT.md`](FINAL_VISUAL_QA_REPORT.md) — final visual and functional QA report, verification summary, and recorded live-flow checks
- [`server/README.md`](server/README.md) — backend implementation notes and phase-level details (may lag behind the final QA documentation on live-test status)
- `docs/verification/` — per-phase verification reports and research notes
- `scripts/` — phase verification scripts

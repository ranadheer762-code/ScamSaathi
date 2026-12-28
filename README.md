# ScamSaathi — Detect. Investigate. Protect.

ScamSaathi is a demonstration investigation application for analyzing suspicious messages, audio recordings, and documents for potential scam indicators. It integrates with Sarvam AI services for message analysis, multilingual translation, voice transcription, and document parsing — each with explicit user consent.

**Status:** Development complete. Not production-ready. For hackathon demonstration only.

## Features

- **Suspicious message analysis** — Sarvam 105B AI analysis of text messages for scam indicators (live verified).
- **Multilingual translation** — Sarvam Mayura translation between English and 10 Indian languages (live verified).
- **Voice transcription** — Sarvam Saaras v4 speech-to-text transcription of audio recordings (upload path tested locally; not yet verified against the live API).
- **Document parsing** — Sarvam Vision Document AI extraction of text and structure from PDFs and images (upload path tested locally; not yet verified against the live API).
- **Four-evidence-lane results** — Observed Facts, Analytical Observations, External Verified Intelligence, Unverified Community Claims.
- **Consent-driven workflows** — Every AI integration requires separate explicit user consent before any data is sent.
- **Privacy-first design** — No raw message, transcript, or document text in URLs, browser storage, or application logs.

## Technology Stack

**Frontend:** React 19, TypeScript, Vite, Tailwind CSS, React Router DOM, React Hook Form, Zod, Lucide React, Recharts, Zustand

**Backend:** Node.js, TypeScript, Express 5, Zod, Multer

**AI Integrations:** Sarvam AI (105B, Mayura, Saaras v4, Vision Document AI)

## Architecture

```
Browser → ScamSaathi Backend → Sarvam AI
```

- The browser **never** calls Sarvam AI directly and **never** sees the Sarvam API key.
- All AI requests go through the ScamSaathi backend at `http://localhost:8787`.
- Each AI endpoint requires explicit user consent before any data is transmitted.
- Temporary upload files are stored in the OS temp directory and cleaned up after success or failure.

## Sarvam AI Integration Status

| Integration | Model | Endpoint | Live API Test | Status |
|-------------|-------|----------|---------------|--------|
| Sarvam 105B Message Analysis | `sarvam-105b` | `POST /api/ai/analyze-message` | Yes | PASS |
| Mayura Translation | `mayura:v1` | `POST /api/ai/translate-message` | Yes | PASS |
| Saaras v4 Transcription | `saaras:v4` | `POST /api/ai/transcribe-audio` | Not since the upload fix | Passes local tests; live result unknown |
| Vision Document AI | `sarvam-vision-v1` | `POST /api/ai/parse-document` | Not since the upload fix | Passes local tests; live result unknown |

Earlier live calls to Saaras v4 and Sarvam Vision returned `PROVIDER_UNAVAILABLE`. A backend bug was sending the text `[object Object]` in place of the file. This is fixed, and regression tests check that the outgoing bytes match the uploaded file, using a local mock of Sarvam. Neither integration has been re-tested against the live API.

## Installation

### Prerequisites
- Node.js 20.12+ (verified with Node v24.19.0)
- npm

### Backend
```powershell
cd R:\SCAMSAATHI\server
npm install
```

### Frontend (from repository root)
```powershell
cd R:\SCAMSAATHI
npm install
```

## Environment Configuration

### Backend (`server/.env`)
Copy the placeholder template and set your Sarvam API key:

```powershell
cd R:\SCAMSAATHI\server
Copy-Item .env.example .env
```

Then edit `server/.env` to set `SARVAM_API_KEY` to your real Sarvam API key. Never commit `.env` or share the key.

### Frontend (`.env`, optional)
Copy the root placeholder if your backend is not at `http://localhost:8787`:

```powershell
Copy-Item .env.example .env
```

`VITE_API_BASE_URL` is non-secret; no secret may ever be placed in a `VITE_*` variable.

## Running

### Start the backend
```powershell
cd R:\SCAMSAATHI\server
npm run dev
# Health check: http://localhost:8787/api/health
```

### Start the frontend
```powershell
cd R:\SCAMSAATHI
npm run dev
# App: http://localhost:5173
```

### Production preview
```powershell
cd R:\SCAMSAATHI
npm run build
npm run preview -- --port 4173 --strictPort
```

## Testing

```powershell
# Backend tests
cd R:\SCAMSAATHI\server
npm test

# Frontend typecheck
cd R:\SCAMSAATHI
npm run typecheck

# Frontend production build
npm run build
```

## Security & Privacy

- **No API keys in frontend:** The Sarvam API key is server-side only and is never sent to the browser.
- **No raw data in storage:** Message text, transcripts, and document text are not stored in `localStorage`, `sessionStorage`, URL parameters, or application logs.
- **Consent required:** Each AI integration (analysis, translation, transcription, document parsing) requires separate explicit user consent.
- **Not production-ready:** No real authentication or RBAC. In-memory rate limiting only. Do not expose publicly without appropriate authentication and deployment security.

## Demo Instructions

1. Start the backend (`npm run dev` in `server/`).
2. Start the frontend (`npm run dev` in root).
3. Open `http://localhost:5173`.
4. Sign in with the demonstration session.
5. Go to **New Investigation → Message**.
6. Enter a suspicious message, select audio, or upload a document.
7. Provide explicit consent for each AI feature you want to use.
8. View results with the four evidence lanes.

## Limitations

- Live Sarvam API testing reported for 105B and Mayura only. Saaras v4 and Vision Document AI have not been verified live.
- Accepted audio: WAV, MP3, AAC, AIFF, OGG/Opus, FLAC, M4A/MP4, AMR, WMA and WebM, up to 30 seconds (checked locally for WAV only). Raw PCM is not supported. Password-protected PDFs may be rejected.
- No real authentication or RBAC.
- In-memory per-IP rate limiter (single-instance, resets on restart).
- No persistent storage; all data lives in browser tab memory only.
- Not for public deployment without security hardening.
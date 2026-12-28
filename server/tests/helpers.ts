import { createServer, type IncomingHttpHeaders, type Server, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { createApp } from '../src/app.js';
import type { AppConfig } from '../src/config/env.js';
import type { Logger } from '../src/utils/logger.js';

export const TEST_API_KEY = 'placeholder-test-key-not-a-real-secret';
export const TEST_ALLOWED_ORIGIN = 'http://allowed.test';
export const TEST_MESSAGE = 'SYNTHETIC TEST MESSAGE: Pay a small fee at example.test and share code 000000.';
export const TEST_TRANSLATION_INPUT =
  'SYNTHETIC TRANSLATION INPUT: Your account will be paused; pay a small fee at example.test and share code 000000.';
export const TEST_TRANSLATED_TEXT =
  'SYNTHETIC TRANSLATION OUTPUT: आपका खाता रोक दिया जाएगा; example.test पर छोटा शुल्क दें और कोड 000000 साझा करें।';
export const VALID_TRANSLATION_REQUEST = {
  input: TEST_TRANSLATION_INPUT,
  sourceLanguage: 'auto',
  targetLanguage: 'hi-IN',
  mode: 'formal',
  outputScript: null,
  numeralsFormat: 'international',
  consent: true,
} as const;

export interface CapturedLogEntry {
  level: 'info' | 'warn' | 'error';
  message: string;
  meta?: Record<string, unknown>;
  raw: string;
}

export function createTestLogger(): { logger: Logger; entries: CapturedLogEntry[] } {
  const entries: CapturedLogEntry[] = [];
  const push = (level: 'info' | 'warn' | 'error', message: string, meta?: Record<string, unknown>) => {
    entries.push({
      level,
      message,
      meta,
      raw: JSON.stringify({ level, message, ...(meta ?? {}) }),
    });
  };
  return {
    entries,
    logger: {
      info: (message, meta) => push('info', message, meta),
      warn: (message, meta) => push('warn', message, meta),
      error: (message, meta) => push('error', message, meta),
    },
  };
}

export function makeTestConfig(overrides: Partial<AppConfig> = {}): AppConfig {
  return {
    nodeEnv: 'test',
    port: 0,
    sarvamApiKey: TEST_API_KEY,
    sarvamBaseUrl: 'http://127.0.0.1:1',
    sarvamModel: 'sarvam-105b',
    sarvamTimeoutMs: 2000,
    sarvamMaxRetries: 2,
    sarvamRetryBaseDelayMs: 1,
    maxMessageLength: 2000,
    maxAudioSizeBytes: 25 * 1024 * 1024,
    maxDocumentSizeBytes: 20 * 1024 * 1024,
    requestBodyLimitBytes: 16384,
    rateLimitWindowMs: 60000,
    rateLimitMax: 100,
    corsOrigins: ['http://localhost:5173', 'http://localhost:4173', TEST_ALLOWED_ORIGIN],
    ...overrides,
  };
}

export const VALID_MODEL_ANALYSIS = {
  summary:
    'The synthetic message asks for a fee and a code, which can resemble a payment or credential request. This is an AI observation only.',
  observations: [
    {
      title: 'Payment request',
      explanation: 'The message asks for a small fee before an unspecified action.',
      evidence: 'Pay a small fee at example.test',
    },
    {
      title: 'Code request',
      explanation: 'The message asks the recipient to share a code; such requests can be risky.',
      evidence: 'share code 000000',
    },
  ],
  potential_indicators: [
    {
      label: 'Upfront payment request',
      explanation: 'Requests for an upfront fee can be a scam pattern, though this alone is not proof.',
      message_excerpt: 'Pay a small fee',
    },
  ],
  recommended_precautions: [
    'Verify the request through an independently found official contact channel.',
    'Do not share verification codes or payment credentials.',
  ],
  limitations: [
    'Only the supplied message text was reviewed; sender identity and links were not checked.',
    'AI-generated observations may be incomplete or incorrect and are not proof of fraud.',
  ],
};

export function sarvamSuccessBody(content: unknown = VALID_MODEL_ANALYSIS): string {
  const text = typeof content === 'string' ? content : JSON.stringify(content);
  return JSON.stringify({
    id: 'chatcmpl-test',
    object: 'chat.completion',
    created: 1730000000,
    model: 'sarvam-105b',
    choices: [
      {
        index: 0,
        finish_reason: 'stop',
        message: { role: 'assistant', content: text },
      },
    ],
    usage: { prompt_tokens: 20, completion_tokens: 30, total_tokens: 50 },
  });
}

export function sarvamTranslationSuccessBody(
  overrides: Partial<{
    request_id: string | null;
    translated_text: string;
    source_language_code: string;
  }> = {},
): string {
  return JSON.stringify({
    request_id: 'sarvam-translation-request-test',
    translated_text: TEST_TRANSLATED_TEXT,
    source_language_code: 'en-IN',
    ...overrides,
  });
}

export interface CapturedSarvamRequest {
  method: string;
  url: string;
  headers: IncomingHttpHeaders;
  body: Buffer;
  bodyText: string;
  bodyJson: unknown;
}

export type SarvamMockHandler = (
  req: CapturedSarvamRequest,
  res: ServerResponse,
) => void | Promise<void>;

export interface MockSarvamServer {
  url: string;
  requests: CapturedSarvamRequest[];
  close(): Promise<void>;
}

export async function startMockSarvam(handler: SarvamMockHandler): Promise<MockSarvamServer> {
  const requests: CapturedSarvamRequest[] = [];
  const server = createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      const body = Buffer.concat(chunks);
      const bodyText = body.toString('utf8');
      let bodyJson: unknown = undefined;
      try {
        bodyJson = JSON.parse(bodyText);
      } catch {
        bodyJson = undefined;
      }
      const captured: CapturedSarvamRequest = {
        method: req.method ?? '',
        url: req.url ?? '',
        headers: req.headers,
        body,
        bodyText,
        bodyJson,
      };
      requests.push(captured);
      Promise.resolve(handler(captured, res)).catch(() => {
        if (!res.headersSent) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: { message: 'mock handler error' } }));
        } else if (!res.writableEnded) {
          res.end();
        }
      });
    });
  });

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address() as AddressInfo;

  return {
    url: `http://127.0.0.1:${address.port}`,
    requests,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.closeAllConnections?.();
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  };
}

export interface TestApp {
  baseUrl: string;
  logs: CapturedLogEntry[];
  close(): Promise<void>;
}

export async function startTestApp(config: AppConfig): Promise<TestApp> {
  const capture = createTestLogger();
  const app = createApp({ config, logger: capture.logger });
  const testApp = await listen(app);
  return { ...testApp, logs: capture.entries };
}

async function listen(app: ReturnType<typeof createApp>): Promise<TestApp> {
  const server: Server = createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address() as AddressInfo;
  return {
    baseUrl: `http://127.0.0.1:${address.port}`,
    logs: [],
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.closeAllConnections?.();
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  };
}

export async function postJson(
  url: string,
  body: unknown,
  options: { headers?: Record<string, string>; rawBody?: string } = {},
): Promise<{ status: number; headers: Headers; json: unknown; text: string }> {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
    body: options.rawBody ?? JSON.stringify(body),
  });
  const text = await response.text();
  let json: unknown = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  return { status: response.status, headers: response.headers, text, json };
}

export interface SuccessAnalysisJson {
  success: true;
  requestId: string;
  analysis: typeof VALID_MODEL_ANALYSIS;
  metadata: { provider: 'Sarvam'; model: string; aiGenerated: true };
}

export interface SuccessTranslationJson {
  success: true;
  requestId: string;
  translation: {
    originalText: string;
    translatedText: string;
    sourceLanguage: string;
    targetLanguage: string;
  };
  metadata: { provider: 'Sarvam'; model: string; aiGenerated: true };
}

export const TEST_TRANSCRIPTION_INPUT_DURATION_SECONDS = 2;
export const TEST_TRANSCRIPT = 'SYNTHETIC TRANSCRIPT: Please share code 000000 with our agent.';
export const TEST_TRANSCRIPT_LANGUAGE_CODE = 'hi-IN';
export const TEST_TRANSCRIPT_LANGUAGE_PROBABILITY = 0.95;
export const VALID_TRANSCRIPTION_CONSENT = { consent: true } as const;

export function sarvamTranscriptionSuccessBody(
  overrides: Partial<{
    request_id: string | null;
    transcript: string;
    language_code: string | null;
    language_probability: number | null;
  }> = {},
): string {
  return JSON.stringify({
    request_id: 'sarvam-transcription-request-test',
    transcript: TEST_TRANSCRIPT,
    language_code: TEST_TRANSCRIPT_LANGUAGE_CODE,
    language_probability: TEST_TRANSCRIPT_LANGUAGE_PROBABILITY,
    ...overrides,
  });
}

export interface SuccessTranscriptionJson {
  success: true;
  requestId: string;
  transcription: {
    transcript: string;
    languageCode: string | null;
    languageProbability: number | null;
    requestId: string | null;
  };
  metadata: { provider: 'Sarvam'; model: string; aiGenerated: true };
}

/** Builds a minimal valid WAV file buffer for the given duration in seconds. */
export function createWavBuffer(
  durationSeconds: number,
  options: { sampleRate?: number; channels?: number; bitsPerSample?: number } = {},
): Buffer {
  const sampleRate = options.sampleRate ?? 16000;
  const channels = options.channels ?? 1;
  const bitsPerSample = options.bitsPerSample ?? 16;
  const byteRate = sampleRate * channels * (bitsPerSample / 8);
  const blockAlign = channels * (bitsPerSample / 8);
  const dataSize = Math.max(0, Math.floor(durationSeconds * byteRate));
  const chunkSize = 4 + 8 + 16 + 8 + dataSize; // WAVE + fmt + data
  const buffer = Buffer.alloc(12 + 8 + 16 + 8 + dataSize);
  let offset = 0;
  buffer.write('RIFF', offset);
  offset += 4;
  buffer.writeUInt32LE(chunkSize, offset);
  offset += 4;
  buffer.write('WAVE', offset);
  offset += 4;
  // fmt subchunk
  buffer.write('fmt ', offset);
  offset += 4;
  buffer.writeUInt32LE(16, offset);
  offset += 4;
  buffer.writeUInt16LE(1, offset); // PCM
  offset += 2;
  buffer.writeUInt16LE(channels, offset);
  offset += 2;
  buffer.writeUInt32LE(sampleRate, offset);
  offset += 4;
  buffer.writeUInt32LE(byteRate, offset);
  offset += 4;
  buffer.writeUInt16LE(blockAlign, offset);
  offset += 2;
  buffer.writeUInt16LE(bitsPerSample, offset);
  offset += 2;
  // data subchunk
  buffer.write('data', offset);
  offset += 4;
  buffer.writeUInt32LE(dataSize, offset);
  offset += 4;
  buffer.fill(0, offset, offset + dataSize); // silence
  return buffer;
}

export type MultipartField = string | Blob | { data: Blob; filename?: string };

export async function postMultipart(
  url: string,
  fields: Record<string, MultipartField>,
  options: { headers?: Record<string, string> } = {},
): Promise<{ status: number; headers: Headers; json: unknown; text: string }> {
  const formData = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    if (typeof value === 'string') {
      formData.append(key, value);
    } else if (value !== null && typeof value === 'object' && 'data' in value) {
      formData.append(key, value.data, value.filename ?? 'upload.bin');
    } else {
      formData.append(key, value as Blob);
    }
  }
  const response = await fetch(url, {
    method: 'POST',
    headers: { ...(options.headers ?? {}) },
    body: formData,
  });
  const text = await response.text();
  let json: unknown = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  return { status: response.status, headers: response.headers, json, text };
}

/**
 * Removes all files from the ScamSaathi transcription temp directory so that
 * cleanup tests are hermetic regardless of files left behind by earlier runs.
 */
export async function clearTranscriptionTempDir(): Promise<void> {
  const { readdir, unlink } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const dir = join(tmpdir(), 'scamsaathi-transcription');
  try {
    const files = await readdir(dir);
    await Promise.all(files.map((file) => unlink(join(dir, file)).catch(() => undefined)));
  } catch {
    /* Directory may not exist yet; that is fine. */
  }
}

/** Removes all files from the ScamSaathi document temp directory. */
export async function clearDocumentTempDir(): Promise<void> {
  const { readdir, unlink } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const dir = join(tmpdir(), 'scamsaathi-document');
  try {
    const files = await readdir(dir);
    await Promise.all(files.map((file) => unlink(join(dir, file)).catch(() => undefined)));
  } catch {
    /* Directory may not exist yet; that is fine. */
  }
}

export const TEST_DOCUMENT_JOB_ID = '019ff577-91b7-7dde-b128-c5f418d06881';
export const TEST_DOCUMENT_RUN_ID = '019ff578-2a3b-7c4d-8e5f-6a7b8c9d0e1f';
export const TEST_DOCUMENT_EXTRACTED_TEXT =
  'SYNTHETIC DOCUMENT CONTENT: This invoice is for payment of $5000 to Example Corp. Please share code 000000.';

export interface SuccessDocumentParseJson {
  success: true;
  requestId: string;
  document: {
    jobId: string;
    status: string;
    runId: string;
  };
  metadata: { provider: 'Sarvam'; model: string; aiGenerated: true };
}

export interface SuccessDocumentStatusJson {
  success: true;
  requestId: string;
  document: {
    jobId: string;
    status: string;
    usage: {
      pagesTotal?: number;
      pagesProcessed?: number;
      pagesSucceeded?: number;
      pagesFailed?: number;
    } | null;
    createdAt: string;
    updatedAt: string;
    pipeline: string | null;
    documents: Array<{
      status: string;
      filename?: string;
      language?: string;
    }> | null;
  };
  metadata: { provider: 'Sarvam'; model: string; aiGenerated: true };
}

export interface SuccessDocumentResultsJson {
  success: true;
  requestId: string;
  document: {
    jobId: string;
    status: string;
    usage: {
      pagesTotal?: number;
      pagesProcessed?: number;
      pagesSucceeded?: number;
      pagesFailed?: number;
    } | null;
    documents: Array<{
      filename?: string;
      pageCount?: number;
      language?: string;
      status?: string;
      pages: Array<{
        pageNum?: number;
        status?: string;
        blocks: Array<{
          blockId: string;
          text: string | null;
          layoutTag: string | null;
        }>;
      }>;
    }>;
  };
  metadata: { provider: 'Sarvam'; model: string; aiGenerated: true };
}

export function sarvamDocumentParseSuccessBody(
  overrides: Partial<{
    job_id: string;
    status: string;
    run_id: string;
  }> = {},
): string {
  return JSON.stringify({
    job_id: TEST_DOCUMENT_JOB_ID,
    status: 'pending',
    run_id: TEST_DOCUMENT_RUN_ID,
    ...overrides,
  });
}

export function sarvamDocumentStatusSuccessBody(
  overrides: Partial<{
    job_id: string;
    status: string;
  }> = {},
): string {
  return JSON.stringify({
    job_id: TEST_DOCUMENT_JOB_ID,
    status: 'pending',
    usage: { pages_total: 1, pages_processed: 1, pages_succeeded: 1, pages_failed: 0 },
    created_at: '2026-12-27T10:00:00Z',
    updated_at: '2026-12-27T10:00:05Z',
    pipeline: 'digitise',
    documents: [
      {
        status: 'pending',
        filename: 'invoice.pdf',
        language: 'en-IN',
      },
    ],
    ...overrides,
  });
}

export function sarvamDocumentResultsSuccessBody(
  overrides: Partial<{
    job_id: string;
    status: string;
  }> = {},
): string {
  return JSON.stringify({
    type: 'digitise',
    job_id: TEST_DOCUMENT_JOB_ID,
    status: 'completed',
    usage: { pages_total: 1, pages_processed: 1, pages_succeeded: 1, pages_failed: 0 },
    documents: [
      {
        filename: 'invoice.pdf',
        page_count: 1,
        language: 'en-IN',
        status: 'completed',
        partial: false,
        warnings: [],
        pages: [
          {
            page_num: 1,
            status: 'completed',
            image_width: 1667,
            image_height: 1250,
            blocks: [
              {
                block_id: 'p1-b1',
                text: TEST_DOCUMENT_EXTRACTED_TEXT,
                layout_tag: 'paragraph',
                reading_order: 1,
                coordinates: { x1: 80, y1: 74, x2: 505, y2: 134 },
                bbox_norm: [0.048, 0.0592, 0.3029, 0.1072],
              },
            ],
          },
        ],
      },
    ],
    ...overrides,
  });
}

/** Builds a minimal valid PDF buffer with /Type /Pages /Count N page tree entry. */
export function createPdfBuffer(pageCount = 1): Buffer {
  const content = `%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count ${pageCount}>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]>>endobj\nxref\n0 4\n0000000000 65535 f\n0000000009 00000 n\n0000000058 00000 n\n0000000115 00000 n\ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n170\n%%EOF`;
  return Buffer.from(content, 'utf8');
}

/** Builds an invalid PDF buffer (valid %PDF header but malformed structure). */
export function createInvalidPdfBuffer(): Buffer {
  return Buffer.from('%PDF-1.4\nmalformed-structure-no-xref-trailer', 'utf8');
}



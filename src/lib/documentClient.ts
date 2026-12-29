/**
 * Client for ScamSaathi's own backend document-AI endpoints (Phase 22).
 *
 * The browser never calls Sarvam directly and never sees the Sarvam API key. Responses
 * and errors are validated again on the client before use, and document text is never
 * logged or included in thrown errors.
 */

import { z } from 'zod';
import { getApiBaseUrl } from '@/lib/aiAnalysisClient';
import type {
  DocumentContentType,
  DocumentJobStatus,
} from '@/types/document';

const successResponseSchema = z
  .object({
    success: z.literal(true),
    requestId: z.string().min(1).max(128),
    document: z
      .object({
        jobId: z.string().min(1).max(128),
        status: z.enum([
          'pending',
          'running',
          'completed',
          'partially_completed',
          'failed',
          'rejected',
        ]),
        runId: z.string().min(1).max(128),
      })
      .strict(),
    metadata: z
      .object({
        provider: z.literal('Sarvam'),
        model: z.string().min(1).max(128),
        aiGenerated: z.literal(true),
      })
      .strict(),
  })
  .strict();

const statusResponseSchema = z
  .object({
    success: z.literal(true),
    requestId: z.string().min(1).max(128),
    document: z
      .object({
        jobId: z.string().min(1).max(128),
        status: z.enum([
          'pending',
          'running',
          'completed',
          'partially_completed',
          'failed',
          'rejected',
        ]),
        usage: z
          .object({
            pagesTotal: z.number().int().nonnegative().optional(),
            pagesProcessed: z.number().int().nonnegative().optional(),
            pagesSucceeded: z.number().int().nonnegative().optional(),
            pagesFailed: z.number().int().nonnegative().optional(),
          })
          .strict()
          .nullable().optional(),
        createdAt: z.string().min(1).max(64),
        updatedAt: z.string().min(1).max(64),
        pipeline: z.string().min(1).max(32).nullable().optional(),
        documents: z
          .array(
            z
              .object({
                status: z.string().min(1).max(32),
                filename: z.string().min(1).max(256).optional(),
                language: z.string().min(1).max(16).optional(),
                error: z
                  .object({
                    code: z.string().min(1).max(64),
                    message: z.string().min(1).max(500),
                    retryable: z.boolean(),
                  })
                  .strict()
                  .optional(),
              })
              .strict()
          )
          .nullable().optional(),
      })
      .strict(),
    metadata: z
      .object({
        provider: z.literal('Sarvam'),
        model: z.string().min(1).max(128),
        aiGenerated: z.literal(true),
      })
      .strict(),
  })
  .strict();

const resultsResponseSchema = z
  .object({
    success: z.literal(true),
    requestId: z.string().min(1).max(128),
    document: z
      .object({
        jobId: z.string().min(1).max(128),
        status: z.enum(['completed', 'partially_completed', 'failed', 'rejected']),
        usage: z
          .object({
            pagesTotal: z.number().int().nonnegative().optional(),
            pagesProcessed: z.number().int().nonnegative().optional(),
            pagesSucceeded: z.number().int().nonnegative().optional(),
            pagesFailed: z.number().int().nonnegative().optional(),
          })
          .strict()
          .nullable().optional(),
        documents: z
          .array(
            z
              .object({
                filename: z.string().min(1).max(256).optional(),
                pageCount: z.number().int().nonnegative().optional(),
                language: z.string().min(1).max(16).optional(),
                status: z.string().min(1).max(32).optional(),
                partial: z.boolean().optional(),
                warnings: z.array(z.unknown()).optional(),
                pages: z
                  .array(
                    z
                      .object({
                        pageNum: z.number().int().nonnegative().optional(),
                        status: z.string().min(1).max(32).optional(),
                        imageWidth: z.number().int().nonnegative().optional(),
                        imageHeight: z.number().int().nonnegative().optional(),
                        blocks: z
                          .array(
                            z
                              .object({
                                blockId: z.string().min(1).max(128),
                                text: z.string().nullable().optional(),
                                layoutTag: z.string().min(1).max(64).nullable().optional(),
                                readingOrder: z.number().int().nonnegative().nullable().optional(),
                                coordinates: z
                                  .object({
                                    x1: z.number().optional(),
                                    y1: z.number().optional(),
                                    x2: z.number().optional(),
                                    y2: z.number().optional(),
                                  })
                                  .strict()
                                  .nullable().optional(),
                                bboxNorm: z.array(z.number().min(0).max(1)).length(4).nullable().optional(),
                              })
                              .strict()
                          )
                          .optional(),
                      })
                      .strict()
                  )
                  .optional(),
              })
              .strict()
          )
          .nullable().optional(),
      })
      .strict(),
    metadata: z
      .object({
        provider: z.literal('Sarvam'),
        model: z.string().min(1).max(128),
        aiGenerated: z.literal(true),
      })
      .strict(),
  })
  .strict();

const errorResponseSchema = z
  .object({
    success: z.literal(false),
    requestId: z.string().min(1).max(128),
    error: z
      .object({
        code: z.string().min(1).max(80),
        message: z.string().min(1).max(500),
      })
      .strict(),
  })
  .strict();

export const DOCUMENT_TIMEOUT_MS = 60_000;
export const DOCUMENT_POLL_INTERVAL_MS = 3_000;
export const DOCUMENT_MAX_POLL_INTERVAL_MS = 10_000;
export const DOCUMENT_MAX_POLL_ATTEMPTS = 30; // a little over 4 minutes of polling
const DOCUMENT_RATE_LIMIT_WAIT_MS = 15_000;

export class DocumentClientError extends Error {
  readonly code: string;
  readonly requestId?: string;
  readonly retryable: boolean;

  constructor(code: string, message: string, requestId?: string, retryable = false) {
    super(message);
    this.name = 'DocumentClientError';
    this.code = code;
    this.requestId = requestId;
    this.retryable = retryable;
  }
}

export interface SubmitDocumentOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
}

export interface SubmitDocumentResponse {
  success: true;
  requestId: string;
  document: {
    jobId: string;
    status: DocumentJobStatus;
    runId: string;
  };
  metadata: {
    provider: 'Sarvam';
    model: string;
    aiGenerated: true;
  };
}

export interface GetDocumentStatusResponse {
  success: true;
  requestId: string;
  document: {
    jobId: string;
    status: DocumentJobStatus;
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
      error?: { code: string; message: string; retryable: boolean };
    }> | null;
  };
  metadata: {
    provider: 'Sarvam';
    model: string;
    aiGenerated: true;
  };
}

export interface GetDocumentResultsResponse {
  success: true;
  requestId: string;
  document: {
    jobId: string;
    status: DocumentJobStatus;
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
      partial?: boolean;
      warnings?: unknown[];
      pages: Array<{
        pageNum?: number;
        status?: string;
        imageWidth?: number;
        imageHeight?: number;
        blocks: Array<{
          blockId: string;
          text: string | null;
          layoutTag: string | null;
          readingOrder: number | null;
          coordinates: { x1?: number; y1?: number; x2?: number; y2?: number } | null;
          bboxNorm: number[] | null;
        }>;
      }>;
    }>;
  };
  metadata: {
    provider: 'Sarvam';
    model: string;
    aiGenerated: true;
  };
}

export interface DocumentApiErrorBody {
  success: false;
  requestId: string;
  error: {
    code: string;
    message: string;
  };
}

export async function submitDocument(
  input: { file: File; consent: true; contentType: DocumentContentType; language?: string | null },
  options: SubmitDocumentOptions = {},
): Promise<SubmitDocumentResponse> {
  const controller = new AbortController();
  let timedOut = false;
  let cancelledByCaller = false;
  const timeoutMs = options.timeoutMs ?? DOCUMENT_TIMEOUT_MS;

  const handleCallerAbort = () => {
    cancelledByCaller = true;
    controller.abort();
  };
  if (options.signal) {
    if (options.signal.aborted) {
      cancelledByCaller = true;
      controller.abort();
    } else {
      options.signal.addEventListener('abort', handleCallerAbort, { once: true });
    }
  }
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    let response: Response;
    try {
      const formData = new FormData();
      formData.append('file', input.file, input.file.name);
      formData.append('consent', 'true');
      formData.append('content_type', input.contentType);
      if (input.language) {
        formData.append('language', input.language);
      }
      response = await fetch(`${getApiBaseUrl()}/api/ai/parse-document`, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });
    } catch {
      if (cancelledByCaller || options.signal?.aborted) {
        throw new DocumentClientError('REQUEST_CANCELLED', 'Document submission was cancelled.');
      }
      if (timedOut) {
        throw new DocumentClientError(
          'NETWORK_TIMEOUT',
          'Document submission timed out. Please try again.',
        );
      }
      throw new DocumentClientError(
        'NETWORK_ERROR',
        'Unable to reach the document parsing service. Please check your connection and try again.',
      );
    }

    const rawText = await response.text();
    let parsed: unknown = null;
    try {
      parsed = rawText ? JSON.parse(rawText) : null;
    } catch {
      parsed = null;
    }

    if (!response.ok) {
      const errorParsed = errorResponseSchema.safeParse(parsed);
      if (errorParsed.success) {
        const errorBody: DocumentApiErrorBody = errorParsed.data;
        throw new DocumentClientError(
          errorBody.error.code,
          errorBody.error.message,
          errorBody.requestId,
          ![
            'DOCUMENT_UNSUPPORTED_FORMAT',
            'DOCUMENT_INVALID_INPUT',
            'DOCUMENT_CONSENT_REQUIRED',
            'DOCUMENT_TOO_LONG',
          ].includes(errorBody.error.code),
        );
      }
      throw new DocumentClientError(
        'HTTP_ERROR',
        'Document submission could not be completed. Please try again.',
      );
    }

    const successParsed = successResponseSchema.safeParse(parsed);
    if (!successParsed.success) {
      throw new DocumentClientError(
        'INVALID_RESPONSE',
        'The document parsing service returned an unexpected response. Please try again.',
      );
    }

    return {
      success: true,
      requestId: successParsed.data.requestId,
      document: {
        jobId: successParsed.data.document.jobId,
        status: successParsed.data.document.status,
        runId: successParsed.data.document.runId,
      },
      metadata: successParsed.data.metadata,
    };
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener('abort', handleCallerAbort);
  }
}

export async function getDocumentStatus(
  jobId: string,
  options: SubmitDocumentOptions = {},
): Promise<GetDocumentStatusResponse> {
  const controller = new AbortController();
  let timedOut = false;
  let cancelledByCaller = false;
  const timeoutMs = options.timeoutMs ?? DOCUMENT_TIMEOUT_MS;

  const handleCallerAbort = () => {
    cancelledByCaller = true;
    controller.abort();
  };
  if (options.signal) {
    if (options.signal.aborted) {
      cancelledByCaller = true;
      controller.abort();
    } else {
      options.signal.addEventListener('abort', handleCallerAbort, { once: true });
    }
  }
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    let response: Response;
    try {
      response = await fetch(
        `${getApiBaseUrl()}/api/ai/parse-document/${encodeURIComponent(jobId)}/status`,
        {
          method: 'GET',
          signal: controller.signal,
        },
      );
    } catch {
      if (cancelledByCaller || options.signal?.aborted) {
        throw new DocumentClientError('REQUEST_CANCELLED', 'Document status check was cancelled.');
      }
      if (timedOut) {
        throw new DocumentClientError(
          'NETWORK_TIMEOUT',
          'Document status check timed out. Please try again.',
        );
      }
      throw new DocumentClientError(
        'NETWORK_ERROR',
        'Unable to reach the document parsing service. Please check your connection and try again.',
      );
    }

    const rawText = await response.text();
    let parsed: unknown = null;
    try {
      parsed = rawText ? JSON.parse(rawText) : null;
    } catch {
      parsed = null;
    }

    if (!response.ok) {
      const errorParsed = errorResponseSchema.safeParse(parsed);
      if (errorParsed.success) {
        const errorBody: DocumentApiErrorBody = errorParsed.data;
        throw new DocumentClientError(
          errorBody.error.code,
          errorBody.error.message,
          errorBody.requestId,
          errorBody.error.code !== 'DOCUMENT_INVALID_INPUT',
        );
      }
      throw new DocumentClientError(
        'HTTP_ERROR',
        'Document status check could not be completed. Please try again.',
      );
    }

    const successParsed = statusResponseSchema.safeParse(parsed);
    if (!successParsed.success) {
      throw new DocumentClientError(
        'INVALID_RESPONSE',
        'The document status service returned an unexpected response. Please try again.',
      );
    }

    return {
      success: true,
      requestId: successParsed.data.requestId,
      document: {
        jobId: successParsed.data.document.jobId,
        status: successParsed.data.document.status,
        usage: successParsed.data.document.usage ?? null,
        createdAt: successParsed.data.document.createdAt,
        updatedAt: successParsed.data.document.updatedAt,
        pipeline: successParsed.data.document.pipeline ?? null,
        documents: successParsed.data.document.documents ?? null,
      },
      metadata: successParsed.data.metadata,
    };
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener('abort', handleCallerAbort);
  }
}

export async function getDocumentResults(
  jobId: string,
  options: SubmitDocumentOptions = {},
): Promise<GetDocumentResultsResponse> {
  const controller = new AbortController();
  let timedOut = false;
  let cancelledByCaller = false;
  const timeoutMs = options.timeoutMs ?? DOCUMENT_TIMEOUT_MS;

  const handleCallerAbort = () => {
    cancelledByCaller = true;
    controller.abort();
  };
  if (options.signal) {
    if (options.signal.aborted) {
      cancelledByCaller = true;
      controller.abort();
    } else {
      options.signal.addEventListener('abort', handleCallerAbort, { once: true });
    }
  }
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    let response: Response;
    try {
      response = await fetch(
        `${getApiBaseUrl()}/api/ai/parse-document/${encodeURIComponent(jobId)}/results`,
        {
          method: 'GET',
          signal: controller.signal,
        },
      );
    } catch {
      if (cancelledByCaller || options.signal?.aborted) {
        throw new DocumentClientError('REQUEST_CANCELLED', 'Document results fetch was cancelled.');
      }
      if (timedOut) {
        throw new DocumentClientError(
          'NETWORK_TIMEOUT',
          'Document results fetch timed out. Please try again.',
        );
      }
      throw new DocumentClientError(
        'NETWORK_ERROR',
        'Unable to reach the document parsing service. Please check your connection and try again.',
      );
    }

    const rawText = await response.text();
    let parsed: unknown = null;
    try {
      parsed = rawText ? JSON.parse(rawText) : null;
    } catch {
      parsed = null;
    }

    if (!response.ok) {
      const errorParsed = errorResponseSchema.safeParse(parsed);
      if (errorParsed.success) {
        const errorBody: DocumentApiErrorBody = errorParsed.data;
        throw new DocumentClientError(
          errorBody.error.code,
          errorBody.error.message,
          errorBody.requestId,
          errorBody.error.code !== 'DOCUMENT_INVALID_INPUT',
        );
      }
      throw new DocumentClientError(
        'HTTP_ERROR',
        'Document results fetch could not be completed. Please try again.',
      );
    }

    const successParsed = resultsResponseSchema.safeParse(parsed);
    if (!successParsed.success) {
      throw new DocumentClientError(
        'INVALID_RESPONSE',
        'The document results service returned an unexpected response. Please try again.',
      );
    }

    return {
      success: true,
      requestId: successParsed.data.requestId,
      document: {
        jobId: successParsed.data.document.jobId,
        status: successParsed.data.document.status,
        usage: successParsed.data.document.usage ?? null,
        documents: (successParsed.data.document.documents ?? []).map((doc) => ({
          filename: doc.filename,
          pageCount: doc.pageCount,
          language: doc.language,
          status: doc.status,
          partial: doc.partial,
          warnings: doc.warnings,
          pages: (doc.pages ?? []).map((page) => ({
            pageNum: page.pageNum,
            status: page.status,
            imageWidth: page.imageWidth,
            imageHeight: page.imageHeight,
            blocks: (page.blocks ?? []).map((block) => ({
              blockId: block.blockId,
              text: block.text ?? null,
              layoutTag: block.layoutTag ?? null,
              readingOrder: block.readingOrder ?? null,
              coordinates: block.coordinates ?? null,
              bboxNorm: block.bboxNorm ?? null,
            })),
          })),
        })),
      },
      metadata: successParsed.data.metadata,
    };
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener('abort', handleCallerAbort);
  }
}

/**
 * Waits between polls, lengthening gradually. The backend shares one per-IP rate limit
 * (20 requests a minute by default) across submit, status and results calls.
 */
function pollDelayMs(attempt: number): number {
  return Math.min(DOCUMENT_POLL_INTERVAL_MS + attempt * 1_000, DOCUMENT_MAX_POLL_INTERVAL_MS);
}

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal?.aborted) {
      resolve();
      return;
    }
    const done = () => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', done);
      resolve();
    };
    const timer = setTimeout(done, ms);
    signal?.addEventListener('abort', done, { once: true });
  });
}

/** Runs a backend call, waiting out the rate limiter instead of failing the whole job. */
export async function withRateLimitRetry<T>(
  call: () => Promise<T>,
  signal?: AbortSignal,
): Promise<T> {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await call();
    } catch (error) {
      const limited =
        error instanceof DocumentClientError && error.code === 'RATE_LIMIT_EXCEEDED';
      if (!limited || attempt >= 4 || signal?.aborted) throw error;
      await wait(DOCUMENT_RATE_LIMIT_WAIT_MS, signal);
    }
  }
}

/**
 * Polls the document status endpoint until a terminal status is reached. Throws
 * NETWORK_TIMEOUT if the job is still unfinished after the maximum number of attempts.
 */
export async function pollDocumentStatus(
  jobId: string,
  options: {
    signal?: AbortSignal;
    maxAttempts?: number;
    onStatus?: (status: DocumentJobStatus) => void;
  } = {},
): Promise<GetDocumentStatusResponse> {
  const maxAttempts = options.maxAttempts ?? DOCUMENT_MAX_POLL_ATTEMPTS;
  const { signal } = options;
  const cancelled = () =>
    new DocumentClientError('REQUEST_CANCELLED', 'Document polling was cancelled.');

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    await wait(pollDelayMs(attempt), signal);
    if (signal?.aborted) throw cancelled();
    const response = await withRateLimitRetry(
      () => getDocumentStatus(jobId, { signal }),
      signal,
    );
    const status = response.document.status;
    options.onStatus?.(status);
    if (
      status === 'completed' ||
      status === 'partially_completed' ||
      status === 'failed' ||
      status === 'rejected'
    ) {
      return response;
    }
  }

  throw new DocumentClientError(
    'NETWORK_TIMEOUT',
    'Sarvam is still processing this document. Retry to check the same job again.',
    undefined,
    true,
  );
}

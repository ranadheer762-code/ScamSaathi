import { inflateSync } from 'node:zlib';
import { z } from 'zod';

/**
 * Sarvam Vision Document AI Parse schema (Phase 22).
 *
 * Constants mirror the official Sarvam Document AI documentation (verified 2026-12-27):
 * - POST https://api.sarvam.ai/doc-ai/v1/job/parse (multipart/form-data)
 * - GET https://api.sarvam.ai/doc-ai/v1/job/{job_id}/status
 * - GET https://api.sarvam.ai/doc-ai/v1/job/{job_id}/results
 * - Model: sarvam-vision-v1 (NOT sarvam-vision)
 * - Output format: json
 * - Content type: printed | handwritten | mixed
 * - Language: BCP-47 (e.g. en-IN, hi-IN), default 'indic'
 * - Max 20 pages per request; max ~100 MiB per file
 * - Supported formats: PDF, JPEG, JPG, PNG, TIFF, TIF, DOCX, ZIP (ZIP not implemented here)
 *
 * Application limits (conservative, below provider maximums):
 * - Max 20 MiB per uploaded file.
 * - Max 20 pages per request (PDF page count parsed from structure; images = 1 page).
 *
 * Duration/validation note: Node.js built-ins do not include a PDF decoder, and no PDF
 * decoding dependency was added. PDF page count is validated by parsing the whole file's
 * object structure, including compressed object streams (no external dependency). For other formats the strongest
 * reliable upload controls are enforced (file size cap, MIME type, extension, magic bytes)
 * and Sarvam itself rejects invalid/oversized documents, which this backend maps to safe
 * document errors.
 */

export const DOCUMENT_MODEL = 'sarvam-vision-v1';
export const DOCUMENT_OUTPUT_FORMAT = 'json';
export const DOCUMENT_MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024;
export const DOCUMENT_MAX_PAGES = 20;
export const DOCUMENT_DEFAULT_CONTENT_TYPE: DocumentContentType = 'printed';
export const DOCUMENT_DEFAULT_LANGUAGE: DocumentLanguage | null = null;

/** Supported application document formats. ZIP archives are intentionally NOT supported. */
export interface DocumentFormat {
  mime: string;
  extensions: string[];
  /** Magic-byte prefixes (hex, lowercase) used to validate file signature. */
  magicBytes: string[][];
  /** Whether reliable page-count validation is available server-side. */
  supportsPageCount: boolean;
}

export const SUPPORTED_DOCUMENT_FORMATS: DocumentFormat[] = [
  {
    mime: 'application/pdf',
    extensions: ['.pdf'],
    magicBytes: [['25', '50', '44', '46']], // %PDF
    supportsPageCount: true,
  },
  {
    mime: 'image/jpeg',
    extensions: ['.jpg', '.jpeg'],
    magicBytes: [['ff', 'd8', 'ff']], // JPEG SOI
    supportsPageCount: false,
  },
  {
    mime: 'image/png',
    extensions: ['.png'],
    magicBytes: [['89', '50', '4e', '47']], // PNG signature
    supportsPageCount: false,
  },
  {
    mime: 'image/tiff',
    extensions: ['.tif', '.tiff'],
    magicBytes: [
      ['49', '49', '2a', '00'], // little-endian TIFF
      ['4d', '4d', '00', '2a'], // big-endian TIFF
    ],
    supportsPageCount: false,
  },
] as const;

export type DocumentFormatEntry = (typeof SUPPORTED_DOCUMENT_FORMATS)[number];
export type SupportedDocumentMime = (typeof SUPPORTED_DOCUMENT_FORMATS)[number]['mime'];

export type DocumentContentType = 'printed' | 'handwritten' | 'mixed';

export type DocumentLanguage =
  | 'en-IN'
  | 'hi-IN'
  | 'bn-IN'
  | 'gu-IN'
  | 'kn-IN'
  | 'ml-IN'
  | 'mr-IN'
  | 'od-IN'
  | 'pa-IN'
  | 'ta-IN'
  | 'te-IN'
  | 'indic';

export function mimeToExtensions(mime: string): string[] | undefined {
  const format = SUPPORTED_DOCUMENT_FORMATS.find((f) => f.mime === mime);
  return format ? format.extensions : undefined;
}

export function extensionToMime(extension: string): SupportedDocumentMime | undefined {
  const lower = extension.toLowerCase();
  const format = SUPPORTED_DOCUMENT_FORMATS.find((f) => f.extensions.includes(lower));
  return format ? format.mime : undefined;
}

export function isSupportedMime(mime: string): boolean {
  return SUPPORTED_DOCUMENT_FORMATS.some((f) => f.mime === mime);
}

export function isSupportedExtension(extension: string): boolean {
  return SUPPORTED_DOCUMENT_FORMATS.some((f) => f.extensions.includes(extension.toLowerCase()));
}

/**
 * Validates the file signature (magic bytes) against the declared MIME type.
 * Returns true when the file's leading bytes match one of the format's magic-byte prefixes.
 */
export function validateFileSignature(buffer: Buffer, mime: string): boolean {
  const format = SUPPORTED_DOCUMENT_FORMATS.find((f) => f.mime === mime);
  if (!format) return false;
  if (buffer.length < 4) return false;
  const header = buffer.slice(0, 4);
  const hex = Array.from(header)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
  return format.magicBytes.some((pattern) => {
    const patternHex = pattern.join('');
    return hex.startsWith(patternHex);
  });
}

const MAX_INFLATED_BYTES = 32 * 1024 * 1024;

/**
 * Reads indirect objects, including those packed in compressed object streams (PDF 1.5+).
 * Later definitions replace earlier ones, matching incremental updates. Returns null when an
 * object stream cannot be read (for example when encrypted), so that the caller fails closed.
 */
function readPdfDictionaries(buffer: Buffer): Map<number, string> | null {
  const text = buffer.toString('latin1');
  const objects = new Map<number, string>();
  const header = /(\d{1,10})\s{1,32}\d{1,5}\s{1,32}obj\b/g;
  let budget = MAX_INFLATED_BYTES;
  let match: RegExpExecArray | null;

  while ((match = header.exec(text)) !== null) {
    const boundary = /\bstream\r?\n|\bendobj\b/g;
    boundary.lastIndex = header.lastIndex;
    const stop = boundary.exec(text);
    if (!stop) break;
    const dictionary = text.slice(header.lastIndex, stop.index);
    objects.set(Number(match[1]), dictionary);
    header.lastIndex = boundary.lastIndex;
    if (stop[0] === 'endobj') continue;

    const streamStart = boundary.lastIndex;
    const streamEnd = text.indexOf('endstream', streamStart);
    if (streamEnd < 0) break;
    header.lastIndex = streamEnd + 'endstream'.length;
    if (!/\/Type\s*\/ObjStm\b/.test(dictionary)) continue;

    let data = buffer.subarray(streamStart, streamEnd);
    try {
      if (/\/FlateDecode\b/.test(dictionary)) {
        data = inflateSync(data, { maxOutputLength: Math.max(1, budget) });
      } else if (/\/Filter\b/.test(dictionary)) {
        return null;
      }
    } catch {
      return null;
    }
    budget -= data.length;
    const count = Number(/\/N\s+(\d+)/.exec(dictionary)?.[1]);
    const first = Number(/\/First\s+(\d+)/.exec(dictionary)?.[1]);
    if (budget < 0 || !Number.isSafeInteger(count) || !Number.isSafeInteger(first)) return null;
    const content = data.toString('latin1');
    const index = content.slice(0, first).trim().split(/\s+/).map(Number);
    if (index.length < count * 2 || index.some((n) => !Number.isSafeInteger(n))) return null;
    for (let i = 0; i < count; i += 1) {
      const end = i + 1 < count ? first + index[i * 2 + 3]! : content.length;
      objects.set(index[i * 2]!, content.slice(first + index[i * 2 + 1]!, end));
    }
  }
  return objects;
}

/**
 * Counts the pages of a complete PDF file without a PDF library. Takes the larger of the page
 * tree's /Count and the number of page objects, so the page limit errs on the strict side.
 * Returns null when the structure cannot be read.
 */
export function parsePdfPageCount(buffer: Buffer): number | null {
  if (buffer.subarray(0, 5).toString('latin1') !== '%PDF-') return null;
  const objects = readPdfDictionaries(buffer);
  if (!objects) return null;

  let treeCount = 0;
  let pageObjects = 0;
  for (const dictionary of objects.values()) {
    if (/\/Type\s*\/Pages\b/.test(dictionary)) {
      const count = Number(/\/Count\s+(\d+)/.exec(dictionary)?.[1] ?? 0);
      treeCount = Math.max(treeCount, count);
    } else if (/\/Type\s*\/Page\b/.test(dictionary)) {
      pageObjects += 1;
    }
  }
  return Math.max(treeCount, pageObjects) || null;
}

/** Strict validation of the multipart document submission fields. */
export const parseDocumentRequestSchema = z
  .object({
    consent: z.literal(true),
    content_type: z
      .enum(['printed', 'handwritten', 'mixed'] as const)
      .default(DOCUMENT_DEFAULT_CONTENT_TYPE),
    language: z
      .union([
        z.enum([
          'en-IN',
          'hi-IN',
          'bn-IN',
          'gu-IN',
          'kn-IN',
          'ml-IN',
          'mr-IN',
          'od-IN',
          'pa-IN',
          'ta-IN',
          'te-IN',
          'indic',
        ] as const),
        z.null(),
      ])
      .default(DOCUMENT_DEFAULT_LANGUAGE),
  })
  .strict();

export type ParseDocumentRequest = z.infer<typeof parseDocumentRequestSchema>;

/**
 * Strict validation of the Sarvam Document AI Parse submission response.
 * Only documented response fields are accepted; raw provider body is never returned.
 */
export const sarvamDocumentParseResponseSchema = z
  .object({
    job_id: z.string().trim().min(1).max(128),
    status: z.enum(['pending', 'running', 'completed', 'partially_completed', 'failed', 'rejected']),
    run_id: z.string().trim().min(1).max(128),
  })
  .strict();

export type SarvamDocumentParseResponse = z.infer<typeof sarvamDocumentParseResponseSchema>;

/**
 * Strict validation of the Sarvam Document AI job status response.
 */
export const sarvamDocumentStatusResponseSchema = z
  .object({
    job_id: z.string().trim().min(1).max(128),
    status: z.enum(['pending', 'running', 'completed', 'partially_completed', 'failed', 'rejected']),
    usage: z
      .object({
        pages_total: z.number().int().nonnegative().optional(),
        pages_processed: z.number().int().nonnegative().optional(),
        pages_succeeded: z.number().int().nonnegative().optional(),
        pages_failed: z.number().int().nonnegative().optional(),
      })
      .strict()
      .optional(),
    created_at: z.string().trim().min(1).max(64),
    updated_at: z.string().trim().min(1).max(64),
    pipeline: z.string().trim().min(1).max(32).optional(),
    documents: z
      .array(
        z
          .object({
            status: z.string().trim().min(1).max(32),
            filename: z.string().trim().min(1).max(256).optional(),
            language: z.string().trim().min(1).max(16).optional(),
            error: z
              .object({
                code: z.string().trim().min(1).max(64),
                message: z.string().trim().min(1).max(500),
                retryable: z.boolean(),
              })
              .strict()
              .optional(),
          })
          .strict()
      )
      .optional(),
  })
  .strict();

export type SarvamDocumentStatusResponse = z.infer<typeof sarvamDocumentStatusResponseSchema>;

/**
 * Strict validation of a single document block from Parse results (type: digitise).
 * Block `text` may contain an HTML <table> for tables; the frontend must escape it.
 */
export const documentBlockSchema = z
  .object({
    block_id: z.string().trim().min(1).max(128),
    text: z.string().optional(),
    layout_tag: z.string().trim().min(1).max(64).optional(),
    reading_order: z.number().int().nonnegative().optional(),
    coordinates: z
      .object({
        x1: z.number().optional(),
        y1: z.number().optional(),
        x2: z.number().optional(),
        y2: z.number().optional(),
      })
      .strict()
      .optional(),
    bbox_norm: z.array(z.number().min(0).max(1)).length(4).optional(),
  })
  .strict();

export type DocumentBlock = z.infer<typeof documentBlockSchema>;

/**
 * Strict validation of a single document page from Parse results.
 */
export const documentPageSchema = z
  .object({
    page_num: z.number().int().nonnegative().optional(),
    status: z.string().trim().min(1).max(32).optional(),
    image_width: z.number().int().nonnegative().optional(),
    image_height: z.number().int().nonnegative().optional(),
    blocks: z.array(documentBlockSchema).optional(),
  })
  .strict();

export type DocumentPage = z.infer<typeof documentPageSchema>;

/**
 * Strict validation of a single document from Parse results.
 */
export const documentResultSchema = z
  .object({
    filename: z.string().trim().min(1).max(256).optional(),
    page_count: z.number().int().nonnegative().optional(),
    language: z.string().trim().min(1).max(16).optional(),
    status: z.string().trim().min(1).max(32).optional(),
    partial: z.boolean().optional(),
    warnings: z.array(z.unknown()).optional(),
    pages: z.array(documentPageSchema).optional(),
  })
  .strict();

export type DocumentResult = z.infer<typeof documentResultSchema>;

/**
 * Strict validation of the Sarvam Document AI results response (type: digitise).
 */
export const sarvamDocumentResultsResponseSchema = z
  .object({
    type: z.literal('digitise'),
    job_id: z.string().trim().min(1).max(128),
    status: z.enum(['completed', 'partially_completed', 'failed', 'rejected']),
    usage: z
      .object({
        pages_total: z.number().int().nonnegative().optional(),
        pages_processed: z.number().int().nonnegative().optional(),
        pages_succeeded: z.number().int().nonnegative().optional(),
        pages_failed: z.number().int().nonnegative().optional(),
      })
      .strict()
      .optional(),
    documents: z.array(documentResultSchema).optional(),
  })
  .strict();

export type SarvamDocumentResultsResponse = z.infer<typeof sarvamDocumentResultsResponseSchema>;

export interface DocumentParseResult {
  jobId: string;
  status: string;
  runId: string;
}

export interface DocumentStatusResult {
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
    error?: { code: string; message: string; retryable: boolean };
  }> | null;
}

export interface DocumentResultsResult {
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
}

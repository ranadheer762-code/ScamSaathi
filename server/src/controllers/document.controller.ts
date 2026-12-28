import type { RequestHandler } from 'express';
import { open as openFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { randomBytes } from 'node:crypto';
import multer from 'multer';
import { AppError } from '../utils/safe-errors.js';
import type { DocumentService } from '../services/document.service.js';
import {
  extensionToMime,
  isSupportedExtension,
  parsePdfPageCount,
  validateFileSignature,
} from '../schemas/document.schema.js';

const TEMP_DIR = join(tmpdir(), 'scamsaathi-document');

// Only the leading bytes are needed for signature validation.
// Reading the entire document into memory is intentionally avoided.
const HEADER_READ_BYTES = 64 * 1024;

/** Keeps only the extension, which the upload filter has already checked against an allowlist. */
function neutralFilename(base: string, originalName: string): string {
  return `${base}.${(originalName.split('.').pop() ?? '').toLowerCase()}`;
}

function hasOwn(record: Record<string, unknown>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(record, key);
}

/**
 * Creates a multer middleware for a single document file field named `file`.
 * Files are streamed to a controlled temp directory (never buffered in memory),
 * user-provided filenames are never used as filesystem paths, MIME + extension
 * + magic-byte validation is applied, and a configurable file-size cap rejects
 * oversized uploads during streaming.
 */
export function createDocumentUploadMiddleware(maxFileSizeBytes: number): multer.Multer {
  const storage = multer.diskStorage({
    destination: async (_req, _file, cb) => {
      try {
        await import('node:fs/promises').then((fs) => fs.mkdir(TEMP_DIR, { recursive: true }));
        cb(null, TEMP_DIR);
      } catch (error) {
        cb(error as Error, TEMP_DIR);
      }
    },
    filename: (_req, _file, cb) => {
      cb(null, `${randomBytes(16).toString('hex')}`);
    },
  });

  const fileFilter = (_req: Express.Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const ext = '.' + (file.originalname.split('.').pop() ?? '').toLowerCase();
    if (!isSupportedExtension(ext)) {
      cb(new AppError('DOCUMENT_UNSUPPORTED_FORMAT', 400, 'Unsupported document format.'));
      return;
    }
    // MIME type is client-supplied and unreliable; validate it only as a consistency hint.
    // The real content check happens via file signature in the controller.
    const mime = file.mimetype ?? '';
    const expectedMime = extensionToMime(ext);
    if (mime && expectedMime && mime !== expectedMime) {
      cb(new AppError('DOCUMENT_UNSUPPORTED_FORMAT', 400, 'File type does not match the file extension.'));
      return;
    }
    cb(null, true);
  };

  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: maxFileSizeBytes,
    },
  });
}

export function createDocumentController(
  documentService: DocumentService,
  maxFileSizeBytes: number,
): RequestHandler[] {
  return [
    // Middleware for multipart upload with a single `file` field.
    createDocumentUploadMiddleware(maxFileSizeBytes).single('file'),
    async (req, res, next) => {
      const file = (req as Express.Request & { file?: Express.Multer.File }).file;
      let filePath: string | undefined;
      try {
        const raw = req.body;
        if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
          throw new AppError(
            'DOCUMENT_INVALID_INPUT',
            400,
            'Request body must be a multipart form with a document file, consent, and content type.',
          );
        }
        const record = raw as Record<string, unknown>;
        if (!hasOwn(record, 'consent') || (record.consent !== true && record.consent !== 'true')) {
          throw new AppError(
            'DOCUMENT_CONSENT_REQUIRED',
            400,
            'Explicit consent is required before sending a document for parsing.',
          );
        }

        const contentType = record.content_type;
        if (
          contentType !== 'printed' &&
          contentType !== 'handwritten' &&
          contentType !== 'mixed'
        ) {
          throw new AppError(
            'DOCUMENT_INVALID_INPUT',
            400,
            'Invalid document content type. Use printed, handwritten, or mixed.',
          );
        }

        const language = record.language;
        if (
          language !== null &&
          language !== undefined &&
          typeof language !== 'string'
        ) {
          throw new AppError(
            'DOCUMENT_INVALID_INPUT',
            400,
            'Invalid document language.',
          );
        }

        if (!file) {
          throw new AppError('DOCUMENT_INVALID_INPUT', 400, 'No document file provided.');
        }
        if (file.size === 0) {
          throw new AppError('DOCUMENT_INVALID_INPUT', 400, 'Empty document file.');
        }
        filePath = file.path;

        // Read only the leading bytes for signature validation.
        const headerBuffer = await readFileHeader(filePath);

        const mime = file.mimetype ?? '';
        if (!validateFileSignature(headerBuffer, mime)) {
          throw new AppError(
            'DOCUMENT_UNSUPPORTED_FORMAT',
            400,
            'File signature is inconsistent with the declared document format.',
          );
        }

        // PDF page-count validation (structural parsing, no PDF decoder dependency).
        if (mime === 'application/pdf') {
          const pageCount = parsePdfPageCount(headerBuffer);
          if (pageCount === null) {
            throw new AppError(
              'DOCUMENT_INVALID_INPUT',
              400,
              'Unable to parse the PDF document structure.',
            );
          }
          if (!Number.isFinite(pageCount) || pageCount > 20) {
            throw new AppError(
              'DOCUMENT_TOO_LONG',
              400,
              `Document exceeds the 20-page parsing limit (${pageCount} pages).`,
            );
          }
        }

        const result = await documentService.submitDocument(
          { path: filePath, mimeType: mime, filename: neutralFilename('document', file.originalname) },
          contentType,
          language ?? null,
          req.requestId,
        );

        res.status(201).json({
          success: true,
          requestId: req.requestId,
          document: {
            jobId: result.jobId,
            status: result.status,
            runId: result.runId,
          },
          metadata: {
            provider: 'Sarvam',
            model: 'sarvam-vision-v1',
            aiGenerated: true,
          },
        });
      } catch (error) {
        next(error);
      } finally {
        // Always delete the temporary document file, on success, failure, or interruption.
        if (filePath) {
          await unlink(filePath).catch(() => {
            /* best-effort cleanup; ignore errors */
          });
        }
      }
    },
  ];
}

export function createDocumentStatusController(
  documentService: DocumentService,
): RequestHandler {
  return async (req, res, next) => {
    const { jobId } = req.params;
    if (typeof jobId !== 'string' || jobId.trim().length === 0) {
      next(new AppError('DOCUMENT_INVALID_INPUT', 400, 'Invalid job ID.'));
      return;
    }
    // Sarvam job IDs are UUIDs; reject anything that cannot be a safe URL path segment.
    if (!/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(jobId)) {
      next(new AppError('DOCUMENT_INVALID_INPUT', 400, 'Invalid job ID.'));
      return;
    }
    try {
      const result = await documentService.getDocumentStatus(jobId, req.requestId);
      res.status(200).json({
        success: true,
        requestId: req.requestId,
        document: {
          jobId: result.jobId,
          status: result.status,
          usage: result.usage,
          createdAt: result.createdAt,
          updatedAt: result.updatedAt,
          pipeline: result.pipeline,
          documents: result.documents,
        },
        metadata: {
          provider: 'Sarvam',
          model: 'sarvam-vision-v1',
          aiGenerated: true,
        },
      });
    } catch (error) {
      next(error);
    }
  };
}

export function createDocumentResultsController(
  documentService: DocumentService,
): RequestHandler {
  return async (req, res, next) => {
    const { jobId } = req.params;
    if (typeof jobId !== 'string' || jobId.trim().length === 0) {
      next(new AppError('DOCUMENT_INVALID_INPUT', 400, 'Invalid job ID.'));
      return;
    }
    // Sarvam job IDs are UUIDs; reject anything that cannot be a safe URL path segment.
    if (!/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(jobId)) {
      next(new AppError('DOCUMENT_INVALID_INPUT', 400, 'Invalid job ID.'));
      return;
    }
    try {
      const result = await documentService.getDocumentResults(jobId, req.requestId);
      res.status(200).json({
        success: true,
        requestId: req.requestId,
        document: {
          jobId: result.jobId,
          status: result.status,
          usage: result.usage,
          documents: result.documents,
        },
        metadata: {
          provider: 'Sarvam',
          model: 'sarvam-vision-v1',
          aiGenerated: true,
        },
      });
    } catch (error) {
      next(error);
    }
  };
}

/**
 * Reads only the leading bytes of a file (bounded by HEADER_READ_BYTES) for
 * signature validation. Never buffers the whole document into memory.
 */
async function readFileHeader(filePath: string): Promise<Buffer> {
  const fileHandle = await openFile(filePath, 'r');
  try {
    const buffer = Buffer.alloc(HEADER_READ_BYTES);
    const { bytesRead } = await fileHandle.read(buffer, 0, HEADER_READ_BYTES, 0);
    return buffer.slice(0, bytesRead);
  } finally {
    await fileHandle.close().catch(() => {
      /* best-effort close; ignore errors */
    });
  }
}

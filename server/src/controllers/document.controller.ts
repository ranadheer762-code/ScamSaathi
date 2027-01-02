import type { RequestHandler } from 'express';
import { open as openFile, readFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { AppError } from '../utils/safe-errors.js';
import type { DocumentService } from '../services/document.service.js';
import {
  extensionToMime,
  isSupportedExtension,
  parsePdfPageCount,
  validateFileSignature,
} from '../schemas/document.schema.js';
import { createTempUpload } from '../middleware/temp-upload.js';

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

/** Accepts a single `file` document, screened by extension and declared type. */
export function createDocumentUploadMiddleware(maxFileSizeBytes: number): RequestHandler {
  return createTempUpload({
    tempDir: TEMP_DIR,
    field: 'file',
    maxFileSizeBytes,
    unsupportedCode: 'DOCUMENT_UNSUPPORTED_FORMAT',
    invalidCode: 'DOCUMENT_INVALID_INPUT',
    rejectionFor: (extension, mimeType) => {
      if (!isSupportedExtension(extension)) return 'Unsupported document format.';
      // MIME type is client-supplied; the controller checks the file signature as well.
      const expected = extensionToMime(extension);
      return mimeType && expected && mimeType !== expected
        ? 'File type does not match the file extension.'
        : null;
    },
  });
}

export function createDocumentController(
  documentService: DocumentService,
  maxFileSizeBytes: number,
): RequestHandler[] {
  return [
    // Middleware for multipart upload with a single `file` field.
    createDocumentUploadMiddleware(maxFileSizeBytes),
    async (req, res, next) => {
      const file = (req as Express.Request & { file?: Express.Multer.File }).file;
      // Recorded before any check, so every exit below removes the file.
      const filePath: string | undefined = file?.path;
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
        // Read only the leading bytes for signature validation.
        const headerBuffer = await readFileHeader(file.path);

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
          // The page tree can be anywhere in a PDF, so read the whole (size-capped) file.
          const pageCount = parsePdfPageCount(await readFile(file.path));
          if (pageCount === null) {
            throw new AppError(
              'DOCUMENT_INVALID_INPUT',
              400,
              'Unable to read the PDF structure. It may be damaged or password protected.',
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

        // Do not send a document onward for a client that has already gone away.
        if (res.destroyed) {
          if (filePath) await unlink(filePath).catch(() => undefined);
          return;
        }

        const result = await documentService.submitDocument(
          { path: file.path, mimeType: mime, filename: neutralFilename('document', file.originalname) },
          contentType,
          language ?? null,
          req.requestId,
        );

        // Remove the temporary upload before answering so cleanup is not racy.
        if (filePath) await unlink(filePath).catch(() => undefined);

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
        if (filePath) await unlink(filePath).catch(() => undefined);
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

import type { RequestHandler } from 'express';
import { open as openFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { randomBytes } from 'node:crypto';
import multer from 'multer';
import { AppError } from '../utils/safe-errors.js';
import type { TranscriptionService } from '../services/transcription.service.js';
import {
  extensionToMime,
  isSupportedExtension,
  parseWavDurationSeconds,
  validateFileSignature,
} from '../schemas/transcription.schema.js';

const TEMP_DIR = join(tmpdir(), 'scamsaathi-transcription');

// Only the leading bytes are needed for signature and WAV-header validation.
// Reading the entire audio into memory is intentionally avoided.
const HEADER_READ_BYTES = 64 * 1024;

/** Keeps only the extension, which the upload filter has already checked against an allowlist. */
function neutralFilename(base: string, originalName: string): string {
  return `${base}.${(originalName.split('.').pop() ?? '').toLowerCase()}`;
}

function hasOwn(record: Record<string, unknown>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(record, key);
}

/**
 * Creates a multer middleware for a single audio file field named `audio`.
 * Files are streamed to a controlled temp directory (never buffered in memory),
 * user-provided filenames are never used as filesystem paths, MIME + extension
 * + magic-byte validation is applied, and a configurable file-size cap rejects
 * oversized uploads during streaming.
 */
export function createUploadMiddleware(maxFileSizeBytes: number): multer.Multer {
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
      cb(new AppError('TRANSCRIPTION_UNSUPPORTED_FORMAT', 400, 'Unsupported audio format.'));
      return;
    }
    // MIME type is client-supplied and unreliable; validate it only as a consistency hint.
    // The real content check happens via file signature in the controller.
    const mime = file.mimetype ?? '';
    const expectedMime = extensionToMime(ext);
    if (mime && expectedMime && mime !== expectedMime) {
      cb(new AppError('TRANSCRIPTION_UNSUPPORTED_FORMAT', 400, 'File type does not match the file extension.'));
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

export function createTranscriptionController(
  transcriptionService: TranscriptionService,
): RequestHandler {
  return async (req, res, next) => {
    const file = (req as Express.Request & { file?: Express.Multer.File }).file;
    let filePath: string | undefined;
    try {
      const raw = req.body;
      if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
        throw new AppError(
          'TRANSCRIPTION_INVALID_INPUT',
          400,
          'Request body must be a multipart form with an audio file and consent.',
        );
      }
      const record = raw as Record<string, unknown>;
      if (!hasOwn(record, 'consent') || (record.consent !== true && record.consent !== 'true')) {
        throw new AppError(
          'TRANSCRIPTION_CONSENT_REQUIRED',
          400,
          'Explicit consent is required before sending audio for transcription.',
        );
      }

      if (!file) {
        throw new AppError('TRANSCRIPTION_INVALID_INPUT', 400, 'No audio file provided.');
      }
      if (file.size === 0) {
        throw new AppError('TRANSCRIPTION_INVALID_INPUT', 400, 'Empty audio file.');
      }
      filePath = file.path;

      // Read only the leading bytes for signature and WAV-header validation.
      const headerBuffer = await readFileHeader(filePath);

      const mime = file.mimetype ?? '';
      if (!validateFileSignature(headerBuffer, mime)) {
        throw new AppError(
          'TRANSCRIPTION_UNSUPPORTED_FORMAT',
          400,
          'File signature is inconsistent with the declared audio format.',
        );
      }

      // WAV duration validation (RIFF header parsing, no audio decoder dependency).
      if (mime === 'audio/wav') {
        const duration = parseWavDurationSeconds(headerBuffer);
        if (duration === null) {
          throw new AppError(
            'TRANSCRIPTION_INVALID_INPUT',
            400,
            'Unable to parse the WAV file header.',
          );
        }
        if (!Number.isFinite(duration) || duration > 30) {
          throw new AppError(
            'TRANSCRIPTION_TOO_LONG',
            400,
            `Audio exceeds the 30-second transcription limit (${duration.toFixed(1)} seconds).`,
          );
        }
      }

      const result = await transcriptionService.transcribeAudio(
        { path: filePath, mimeType: mime, filename: neutralFilename('audio', file.originalname) },
        req.requestId,
      );

      res.status(200).json({
        success: true,
        requestId: req.requestId,
        transcription: {
          transcript: result.transcript,
          languageCode: result.languageCode,
          languageProbability: result.languageProbability,
          requestId: result.requestId,
        },
        metadata: {
          provider: 'Sarvam',
          model: result.model,
          aiGenerated: true,
        },
      });
    } catch (error) {
      next(error);
    } finally {
      // Always delete the temporary audio file, on success, failure, or interruption.
      if (filePath) {
        await unlink(filePath).catch(() => {
          /* best-effort cleanup; ignore errors */
        });
      }
    }
  };
}

/**
 * Reads only the leading bytes of a file (bounded by HEADER_READ_BYTES) for
 * signature and WAV-header validation. Never buffers the whole audio into memory.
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

import type { RequestHandler } from 'express';
import { open as openFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { AppError } from '../utils/safe-errors.js';
import type { TranscriptionService } from '../services/transcription.service.js';
import {
  PROVIDER_AUDIO_MIME,
  detectAudioFormat,
  isCompatibleDeclaredMime,
  isSupportedExtension,
  parseWavDurationSeconds,
} from '../schemas/transcription.schema.js';
import { createTempUpload } from '../middleware/temp-upload.js';

const TEMP_DIR = join(tmpdir(), 'scamsaathi-transcription');

// Only the leading bytes are needed for signature and WAV-header validation.
// Reading the entire audio into memory is intentionally avoided.
const HEADER_READ_BYTES = 64 * 1024;

const UNSUPPORTED_AUDIO =
  'Unsupported audio format. Use WAV, MP3, AAC, AIFF, OGG/Opus, FLAC, M4A/MP4, AMR, WMA or WebM.';

function hasOwn(record: Record<string, unknown>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(record, key);
}

/**
 * Accepts a single `audio` file. Only the extension is screened here; the controller checks the
 * file's actual bytes and that the extension and declared type agree with them.
 */
export function createUploadMiddleware(maxFileSizeBytes: number): RequestHandler {
  return createTempUpload({
    tempDir: TEMP_DIR,
    field: 'audio',
    maxFileSizeBytes,
    unsupportedCode: 'TRANSCRIPTION_UNSUPPORTED_FORMAT',
    invalidCode: 'TRANSCRIPTION_INVALID_INPUT',
    rejectionFor: (extension) => (isSupportedExtension(extension) ? null : UNSUPPORTED_AUDIO),
  });
}

export function createTranscriptionController(
  transcriptionService: TranscriptionService,
): RequestHandler {
  return async (req, res, next) => {
    const file = (req as Express.Request & { file?: Express.Multer.File }).file;
    // Recorded before any check, so every exit below removes the file.
    const filePath: string | undefined = file?.path;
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
      // Read only the leading bytes for signature and WAV-header validation.
      const headerBuffer = await readFileBytes(file.path, 0, HEADER_READ_BYTES);
      const format = await detectAudioFormat(headerBuffer, (offset, length) =>
        readFileBytes(file.path, offset, length),
      );
      const extension = '.' + (file.originalname.split('.').pop() ?? '').toLowerCase();
      if (!format) {
        throw new AppError('TRANSCRIPTION_UNSUPPORTED_FORMAT', 400, UNSUPPORTED_AUDIO);
      }
      if (
        !format.extensions.includes(extension) ||
        !isCompatibleDeclaredMime(file.mimetype ?? '', format)
      ) {
        throw new AppError(
          'TRANSCRIPTION_UNSUPPORTED_FORMAT',
          400,
          'The file contents do not match its file type.',
        );
      }

      // WAV duration validation (RIFF header parsing, no audio decoder dependency).
      if (format.id === 'wav') {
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

      // Do not send audio onward for a client that has already gone away.
      if (res.destroyed) {
        if (filePath) await unlink(filePath).catch(() => undefined);
        return;
      }

      const result = await transcriptionService.transcribeAudio(
        { path: file.path, mimeType: PROVIDER_AUDIO_MIME[extension]!, filename: `audio${extension}` },
        req.requestId,
      );

      // Remove the temporary upload before answering so cleanup is not racy.
      if (filePath) await unlink(filePath).catch(() => undefined);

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
      if (filePath) await unlink(filePath).catch(() => undefined);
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

/** Reads a bounded slice of the file. Never buffers the whole audio into memory. */
async function readFileBytes(filePath: string, offset: number, length: number): Promise<Buffer> {
  const fileHandle = await openFile(filePath, 'r');
  try {
    const buffer = Buffer.alloc(length);
    const { bytesRead } = await fileHandle.read(buffer, 0, length, offset);
    return buffer.subarray(0, bytesRead);
  } finally {
    await fileHandle.close().catch(() => {
      /* best-effort close; ignore errors */
    });
  }
}

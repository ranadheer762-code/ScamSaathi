import { mkdir, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
import multer from 'multer';
import type { Request, RequestHandler } from 'express';
import { AppError } from '../utils/safe-errors.js';

export interface TempUploadOptions {
  tempDir: string;
  field: string;
  maxFileSizeBytes: number;
  unsupportedCode: 'TRANSCRIPTION_UNSUPPORTED_FORMAT' | 'DOCUMENT_UNSUPPORTED_FORMAT';
  invalidCode: 'TRANSCRIPTION_INVALID_INPUT' | 'DOCUMENT_INVALID_INPUT';
  /** Returns a user-facing reason to refuse the file from its name and declared type, or null. */
  rejectionFor(extension: string, mimeType: string): string | null;
}

/**
 * Stores one uploaded file in a private temp directory under a random name and guarantees it is
 * removed when the response closes, whether it was sent or the client disconnected.
 */
export function createTempUpload(options: TempUploadOptions): RequestHandler {
  const created = new WeakMap<Request, Set<string>>();
  const rejected = new WeakMap<Request, string>();

  const upload = multer({
    storage: multer.diskStorage({
      destination: (_req, _file, cb) => {
        mkdir(options.tempDir, { recursive: true, mode: 0o700 }).then(
          () => cb(null, options.tempDir),
          (error: Error) => cb(error, options.tempDir),
        );
      },
      filename: (req, _file, cb) => {
        const name = randomBytes(16).toString('hex');
        created.get(req as Request)?.add(join(options.tempDir, name));
        cb(null, name);
      },
    }),
    fileFilter: (req, file, cb) => {
      const extension = '.' + (file.originalname.split('.').pop() ?? '').toLowerCase();
      const reason = options.rejectionFor(extension, file.mimetype ?? '');
      // Skip the file instead of erroring here, so the request body is fully read and the
      // client receives the validation message rather than a reset connection.
      if (reason) rejected.set(req as Request, reason);
      cb(null, !reason);
    },
    limits: { fileSize: options.maxFileSizeBytes, files: 1 },
  }).single(options.field);

  return (req, res, next) => {
    const paths = new Set<string>();
    created.set(req, paths);
    res.once('close', () => {
      for (const path of paths) void unlink(path).catch(() => undefined);
    });

    upload(req, res, (error: unknown) => {
      const reason = rejected.get(req);
      if (!error) {
        next(reason ? new AppError(options.unsupportedCode, 400, reason) : undefined);
        return;
      }
      const candidate = error as { code?: string; syscall?: string };
      // Size limits keep their 413 handling; disk failures stay server errors.
      if (candidate.code === 'LIMIT_FILE_SIZE' || candidate.syscall) {
        next(error);
        return;
      }
      next(new AppError(options.invalidCode, 400, 'The upload could not be read. Send one file.'));
    });
  };
}

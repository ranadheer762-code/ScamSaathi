import { Router } from 'express';
import type { AppConfig } from '../config/env.js';
import { createAnalysisController } from '../controllers/analysis.controller.js';
import { createTranslationController } from '../controllers/translation.controller.js';
import {
  createTranscriptionController,
  createUploadMiddleware,
} from '../controllers/transcription.controller.js';
import {
  createDocumentController,
  createDocumentResultsController,
  createDocumentStatusController,
} from '../controllers/document.controller.js';
import { createRateLimitMiddleware } from '../middleware/rate-limit.js';
import type { AnalysisService } from '../services/analysis.service.js';
import type { DocumentService } from '../services/document.service.js';
import type { TranscriptionService } from '../services/transcription.service.js';
import type { TranslationService } from '../services/translation.service.js';

export function createAnalysisRouter(
  analysisService: AnalysisService,
  translationService: TranslationService,
  transcriptionService: TranscriptionService,
  documentService: DocumentService,
  config: AppConfig,
): Router {
  const router = Router();
  // One shared per-IP bucket protects all paid AI endpoints from abuse.
  const rateLimit = createRateLimitMiddleware({
    windowMs: config.rateLimitWindowMs,
    max: config.rateLimitMax,
  });

  router.post(
    '/analyze-message',
    rateLimit,
    createAnalysisController(analysisService, config),
  );

  router.post(
    '/translate-message',
    rateLimit,
    createTranslationController(translationService),
  );

  router.post(
    '/transcribe-audio',
    rateLimit,
    createUploadMiddleware(config.maxAudioSizeBytes),
    createTranscriptionController(transcriptionService),
  );

  const [documentUploadMiddleware, documentSubmitHandler] =
    createDocumentController(documentService, config.maxDocumentSizeBytes);

  router.post(
    '/parse-document',
    rateLimit,
    documentUploadMiddleware,
    documentSubmitHandler,
  );

  router.get(
    '/parse-document/:jobId/status',
    rateLimit,
    createDocumentStatusController(documentService),
  );

  router.get(
    '/parse-document/:jobId/results',
    rateLimit,
    createDocumentResultsController(documentService),
  );

  return router;
}

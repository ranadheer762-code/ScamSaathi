import type { SarvamService, UploadFile } from './sarvam.service.js';

export interface SubmitDocumentResult {
  jobId: string;
  status: string;
  runId: string;
}

export interface GetDocumentStatusResult {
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

export interface GetDocumentResultsResult {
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

export class DocumentService {
  private readonly sarvam: SarvamService;

  constructor(sarvam: SarvamService) {
    this.sarvam = sarvam;
  }

  async submitDocument(
    file: UploadFile,
    contentType: string,
    language: string | null,
    requestId: string,
  ): Promise<SubmitDocumentResult> {
    const result = await this.sarvam.parseDocument(file, contentType, language, requestId);

    return {
      jobId: result.jobId,
      status: result.status,
      runId: result.runId,
    };
  }

  async getDocumentStatus(jobId: string, requestId: string): Promise<GetDocumentStatusResult> {
    const result = await this.sarvam.getDocumentStatus(jobId, requestId);

    return {
      jobId: result.jobId,
      status: result.status,
      usage: result.usage,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
      pipeline: result.pipeline,
      documents: result.documents,
    };
  }

  async getDocumentResults(jobId: string, requestId: string): Promise<GetDocumentResultsResult> {
    const result = await this.sarvam.getDocumentResults(jobId, requestId);

    return {
      jobId: result.jobId,
      status: result.status,
      usage: result.usage,
      documents: result.documents.map((doc) => ({
        filename: doc.filename,
        pageCount: doc.pageCount,
        language: doc.language,
        status: doc.status,
        partial: doc.partial,
        warnings: doc.warnings,
        pages: doc.pages.map((page) => ({
          pageNum: page.pageNum,
          status: page.status,
          imageWidth: page.imageWidth,
          imageHeight: page.imageHeight,
          blocks: page.blocks.map((block) => ({
            blockId: block.blockId,
            text: block.text,
            layoutTag: block.layoutTag,
            readingOrder: block.readingOrder,
            coordinates: block.coordinates,
            bboxNorm: block.bboxNorm,
          })),
        })),
      })),
    };
  }
}

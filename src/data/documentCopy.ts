/**
 * Copy and helper constants for Phase 22 Sarvam Vision Document AI document parsing.
 *
 * Document parsing is optional and deliberately separate from Sarvam 105B analysis.
 * Sarvam Vision extracts document text and structure; it does not detect scams or
 * assign risk.
 */

export interface DocumentFileInfo {
  name: string;
  size: number;
  type: string;
}

/** Supported document file extensions for the document parsing workflow. */
export const SUPPORTED_DOCUMENT_EXTENSIONS = [
  '.pdf',
  '.jpg',
  '.jpeg',
  '.png',
  '.tif',
  '.tiff',
];

export const DOCUMENT_MAX_BYTES = 20 * 1024 * 1024;

export function isParsableDocument(file: { name: string }): boolean {
  const extension = `.${file.name.split('.').pop()?.toLowerCase() ?? ''}`;
  return SUPPORTED_DOCUMENT_EXTENSIONS.includes(extension);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function documentContentTypeLabel(value: DocumentContentType): string {
  switch (value) {
    case 'printed':
      return 'Printed text';
    case 'handwritten':
      return 'Handwritten text';
    case 'mixed':
      return 'Mixed text';
    default:
      return value;
  }
}

export type DocumentContentType = 'printed' | 'handwritten' | 'mixed';

export const documentCopy = {
  panel: {
    heading: 'Document Parsing',
    tag: 'Optional · Sarvam Vision Document AI',
    description:
      'Optionally extract text and structure from a suspicious document with Sarvam Vision Document AI. Parsing is separate from AI analysis and never replaces your original document.',
    fileLabel: 'Select document',
    fileHint:
      'Supported formats: PDF, JPEG/JPG, PNG, TIFF/TIF. Documents up to 20 pages and 20 MB are supported.',
    fileSelected: 'Selected document',
    sizeLabel: 'Size',
    typeLabel: 'Type',
    removeLabel: 'Remove document',
    replaceLabel: 'Replace document',
    contentTypeLabel: 'Document text type',
    contentTypeHint:
      'Choose the kind of text in the document. This helps Sarvam Vision read it more accurately.',
    consentLabel: 'Parse document',
    parseLabel: 'Parse document',
    uploadingAnnouncement: 'Uploading your document through the ScamSaathi backend...',
    jobStatusPrefix: 'Sarvam job status: ',
    tooLargeError: 'This document is larger than 20 MB. Choose a smaller file.',
    jobFailedError: 'Sarvam could not process this document.',
    noTextError: 'Sarvam finished but returned no readable text from this document.',
    oneAtATime:
      'One document can be parsed at a time. Other files are only listed locally.',
    reviewBelow: 'Review the extracted document text below.',
    parsingLabel: 'Parsing document with Sarvam Vision Document AI...',
    parsingAnnouncement:
      'Sending your document to Sarvam Vision Document AI through the ScamSaathi backend for text extraction.',
    localTooLongError:
      "This document exceeds the supported limits. Use a document with up to 20 pages and under 20 MB.",
    genericError: 'Document parsing could not be completed. Please try again.',
  },
  consent: {
    paragraphs: [
      'Your document will be sent to Sarvam Vision Document AI through the ScamSaathi backend for text and structure extraction. The document may contain personal or financial information.',
      'Sarvam Document AI is an external service and processes the document under its own terms and data-retention settings. Sarvam reports an eight-day retention window for Document AI data. No automatic redaction is applied before sending; this is not an anonymisation guarantee. Parsing uses the document exactly as submitted.',
      'ScamSaathi does not store your document or extracted text. Results stay in this browser tab memory only and are cleared when you change the document, clear the form, or leave the page.',
      'Document parsing only extracts text and structure. It does not verify document authenticity, confirm a company or bank, check payments, verify URLs or phone numbers, or assign a risk classification.',
    ],
    checkboxLabel:
      'I understand and consent to sending this document to Sarvam Vision Document AI for parsing',
    requiredError:
      'Confirm your consent before sending the document for parsing.',
  },
  result: {
    heading: 'Parsed Document Content',
    tag: 'Sarvam Vision Document AI · machine-extracted text',
    contentLabel: 'Extracted content',
    contentBadge: 'Machine-extracted',
    pageLabel: 'Page',
    statusLabel: 'Status',
    editLabel: 'Edit extracted text',
    confirmLabel: 'Confirm extracted text',
    copyLabel: 'Copy extracted text',
    partialNote: 'Sarvam could not read the whole document. Some text or pages are missing.',
    copiedToast: 'Extracted text copied to clipboard.',
    copyFailedToast: 'Copy failed — select the extracted text shown above instead.',
    reParseLabel: 'Re-parse document',
    removeDocumentLabel: 'Remove document',
    modelLabel: 'Model',
    pageCountLabel: 'Pages',
    disclaimer:
      'This content was extracted automatically and may contain OCR errors, missing text, or incorrect reading order. Review the extracted content against the original document before using it as investigation evidence.',
    confirmationNotice:
      'The text below is confirmed as your investigation evidence. It will be treated as user-provided evidence and preserved as Observed Facts.',
    analysisChoiceLegend: 'What to do with the confirmed text',
    analysisChoiceAnalyzeLabel: 'Analyze document text for scam indicators',
    analysisChoiceAnalyzeDescription:
      'Sends the confirmed document text to Sarvam 105B through the ScamSaathi backend for AI analysis. A separate consent is required.',
    analysisChoiceKeepLabel: 'Keep document text without analysis',
    analysisChoiceKeepDescription:
      'Keeps the confirmed document text in this screen without sending it for AI analysis.',
    analysisInputNoteLabel: 'Analysis input: Confirmed document text (Sarvam Vision Document AI).',
    analysisInputNoteBody:
      'The AI analysis will be based on the confirmed document text above, not the original document. Your confirmed document text is preserved as user-provided evidence.',
  },
  error: {
    heading: 'Document parsing could not be completed',
    referencePrefix: 'Reference: ',
    noFallbackNote:
      'Your document was not changed and no demonstration extraction was substituted. You can re-upload or retry manually.',
    retryLabel: 'Try Again',
    retryingLabel: 'Retrying...',
  },
} as const;

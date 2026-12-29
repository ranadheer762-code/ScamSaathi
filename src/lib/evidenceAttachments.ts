/**
 * Metadata-only helpers for the locally listed evidence attachments. These files are inspected
 * for name, extension, and size only. Parsable documents are handled by Document Parsing instead.
 */

import {
  ATTACHMENT_ACCEPT,
  ATTACHMENT_MAX_BYTES,
  type AttachmentKind,
} from '@/data/demoInvestigation';

const SCREENSHOT_EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp', 'tif', 'tiff'];
const AUDIO_EXTENSIONS = ['mp3', 'wav', 'm4a'];
const DOCUMENT_EXTENSIONS = ['pdf', 'txt', 'eml'];

export interface InspectedAttachment {
  name: string;
  kind: AttachmentKind;
  size: string;
}

export interface SkippedAttachment {
  name: string;
  reason: 'unsupported' | 'too-large';
}

export interface InspectedFiles {
  accepted: InspectedAttachment[];
  skipped: SkippedAttachment[];
}

export { ATTACHMENT_ACCEPT };

export function classifyAttachmentKind(filename: string): AttachmentKind | null {
  const extension = filename.split('.').pop()?.toLowerCase() ?? '';
  if (SCREENSHOT_EXTENSIONS.includes(extension)) return 'Screenshot';
  if (AUDIO_EXTENSIONS.includes(extension)) return 'Audio recording';
  if (DOCUMENT_EXTENSIONS.includes(extension)) return 'Document';
  return null;
}

export function formatAttachmentSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function inspectEvidenceFiles(files: ArrayLike<File>): InspectedFiles {
  const accepted: InspectedAttachment[] = [];
  const skipped: SkippedAttachment[] = [];

  Array.from(files).forEach((file) => {
    const kind = classifyAttachmentKind(file.name);
    if (!kind) {
      skipped.push({ name: file.name, reason: 'unsupported' });
      return;
    }
    if (file.size > ATTACHMENT_MAX_BYTES) {
      skipped.push({ name: file.name, reason: 'too-large' });
      return;
    }
    accepted.push({ name: file.name, kind, size: formatAttachmentSize(file.size) });
  });

  return { accepted, skipped };
}

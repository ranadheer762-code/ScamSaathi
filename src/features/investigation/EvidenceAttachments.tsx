import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { FileText, FolderOpen, Image as ImageIcon, Mic, UploadCloud, X } from 'lucide-react';
import { Button } from '@/components/ui';
import { cn } from '@/lib/cn';
import {
  investigationCopy,
  type AttachmentKind,
  type EvidenceAttachment,
} from '@/data/demoInvestigation';
import { ATTACHMENT_ACCEPT } from '@/lib/evidenceAttachments';

export interface EvidenceAttachmentsProps {
  attachments: EvidenceAttachment[];
  onAddFiles: (files: File[]) => void;
  onRemove: (id: string) => void;
}

const kindIcons: Record<AttachmentKind, typeof ImageIcon> = {
  Screenshot: ImageIcon,
  Document: FileText,
  'Audio recording': Mic,
};

/**
 * Optional evidence attachment list. Listed files are metadata only. The page routes a PDF or
 * image to Document Parsing, which uploads it only after consent; the note below says so.
 * The Stitch reference pre-populates a fixture file; here the list starts empty so no
 * fabricated evidence is attached to a real user's form.
 */
export function EvidenceAttachments({
  attachments,
  onAddFiles,
  onRemove,
}: EvidenceAttachmentsProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const files = event.target.files ? Array.from(event.target.files) : [];
    if (files.length > 0) onAddFiles(files);
    event.target.value = '';
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    const files = event.dataTransfer?.files ? Array.from(event.dataTransfer.files) : [];
    if (files.length > 0) onAddFiles(files);
  }

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <h2 className="font-title text-title-md text-on-surface">
            {investigationCopy.attachments.heading}
          </h2>
          <span className="rounded-sm border border-outline bg-surface-elevated px-2 py-0.5 font-label text-label-sm text-on-surface-variant">
            {investigationCopy.attachments.optionalBadge}
          </span>
        </div>
        <span className="font-body text-body-sm text-on-surface-variant">
          {investigationCopy.attachments.helper}
        </span>
      </div>

      <div
        id="drop-zone"
        onDragEnter={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setDragging(false);
          }
        }}
        onDrop={handleDrop}
        className={cn(
          'flex flex-col items-center justify-between gap-gutter-md rounded-md border border-dashed p-gutter-xl transition-colors duration-state-change sm:flex-row',
          dragging
            ? 'border-primary bg-surface-elevated'
            : 'border-outline bg-surface-elevated/60 hover:border-primary/40 hover:bg-surface-elevated',
        )}
      >
        <div className="flex items-center gap-gutter-md">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-outline bg-surface text-on-surface-variant">
            <UploadCloud className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5 text-center sm:text-left">
            <p className="font-body text-body-sm font-medium text-on-surface">
              {investigationCopy.attachments.dropTitle}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant">
              {investigationCopy.attachments.formats}
            </p>
          </div>
        </div>

        <input
          ref={fileInputRef}
          id="file-input"
          type="file"
          multiple
          accept={ATTACHMENT_ACCEPT}
          className="hidden"
          tabIndex={-1}
          aria-hidden="true"
          onChange={handleFileChange}
        />

        <Button
          id="browse-files-btn"
          type="button"
          variant="secondary"
          size="md"
          leftIcon={<FolderOpen className="h-4 w-4 text-on-surface-variant" aria-hidden="true" />}
          onClick={() => fileInputRef.current?.click()}
          className="shrink-0 !text-label-md !font-semibold"
        >
          {investigationCopy.attachments.browseLabel}
        </Button>
      </div>

      {attachments.length > 0 ? (
        <ul
          id="attachment-list"
          aria-label={investigationCopy.attachments.listLabel}
          className="divide-y divide-outline-subtle overflow-hidden rounded-md border border-outline bg-surface"
        >
          {attachments.map((attachment) => {
            const KindIcon = kindIcons[attachment.kind];
            return (
              <li
                key={attachment.id}
                className="flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm transition-colors duration-150 hover:bg-surface-elevated/60"
              >
                <div className="flex min-w-0 items-center gap-gutter-md">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-outline bg-surface-elevated text-on-surface-variant">
                    <KindIcon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-mono text-mono-sm text-on-surface">
                      {attachment.name}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      {`${attachment.kind} · ${attachment.size}`}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label={`Remove ${attachment.name}`}
                  onClick={() => onRemove(attachment.id)}
                  className="inline-flex shrink-0 items-center gap-1 rounded px-2 py-1 font-label text-label-sm text-on-surface-variant transition-colors duration-150 hover:bg-surface-elevated hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary max-sm:min-h-11 max-sm:min-w-11 max-sm:justify-center"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{investigationCopy.attachments.removeLabel}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}

      <p className="font-body text-body-sm text-on-surface-variant">
        {investigationCopy.attachments.demoNote}
      </p>
    </div>
  );
}

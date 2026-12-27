import { useState } from 'react';
import { Button, Select, Textarea } from '@/components/ui';
import {
  caseStatusOptions,
  detailCopy,
  type DetailNote,
} from '@/data/demoInvestigationDetail';

export interface InvestigationCaseManagementProps {
  statusSelection: string;
  onStatusSelectionChange: (value: string) => void;
  onUpdateStatus: () => void;
  onMarkReviewed: () => void;
  onArchiveRequest: () => void;
  notes: DetailNote[];
  /** Returns true when the note was accepted so the textarea can clear. */
  onAddNote: (text: string) => boolean;
}

/**
 * "Analyst Notes & Case Management" section from the Stitch reference. All controls are local
 * frontend demonstrations: status updates prepend a local timeline entry, notes stay in memory
 * for this view, and nothing is persisted or sent.
 */
export function InvestigationCaseManagement({
  statusSelection,
  onStatusSelectionChange,
  onUpdateStatus,
  onMarkReviewed,
  onArchiveRequest,
  notes,
  onAddNote,
}: InvestigationCaseManagementProps) {
  const { caseManagement: copy } = detailCopy;
  const [noteText, setNoteText] = useState('');

  function handleAddNote() {
    if (onAddNote(noteText)) setNoteText('');
  }

  return (
    <section aria-label={copy.ariaLabel} className="flex flex-col gap-4 lg:col-span-7">
      <h2 className="font-title text-title-md font-semibold tracking-tight text-on-surface">
        {copy.heading}
      </h2>

      {/* Case status and archive controls */}
      <div className="flex flex-col gap-4 rounded-md border border-outline bg-surface-elevated p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <Select
            id="case-status-select"
            label={copy.statusLabel}
            inputSize="sm"
            options={caseStatusOptions.map((option) => ({ value: option, label: option }))}
            value={statusSelection}
            onChange={(event) => onStatusSelectionChange(event.target.value)}
            containerClassName="min-w-0 flex-1"
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button
              id="update-status-btn"
              type="button"
              variant="primary"
              size="md"
              onClick={onUpdateStatus}
              className="!px-3.5"
            >
              {copy.updateStatusLabel}
            </Button>
            <Button
              id="mark-reviewed-btn"
              type="button"
              variant="secondary"
              size="md"
              onClick={onMarkReviewed}
              className="!px-3.5"
            >
              {copy.markReviewedLabel}
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline pt-3">
          <span className="font-body text-body-sm text-on-surface-variant">
            {copy.archivePrompt}
          </span>
          <Button
            id="archive-case-btn"
            type="button"
            variant="secondary"
            size="sm"
            onClick={onArchiveRequest}
            className="!px-3"
          >
            {copy.archiveLabel}
          </Button>
        </div>
      </div>

      {/* Internal notes */}
      <div className="flex flex-col gap-4 rounded-md border border-outline bg-surface p-5">
        <div className="flex flex-col gap-2">
          <Textarea
            id="new-note-input"
            label={copy.noteLabel}
            rows={2}
            placeholder={copy.notePlaceholder}
            value={noteText}
            onChange={(event) => setNoteText(event.target.value)}
            className="!bg-surface-elevated focus:!bg-surface"
          />
          <div className="flex justify-end">
            <Button
              id="add-note-btn"
              type="button"
              variant="primary"
              size="sm"
              onClick={handleAddNote}
              className="!px-3.5"
            >
              {copy.addNoteLabel}
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-outline-subtle pt-3">
          <span className="font-label text-label-sm text-on-surface-variant">
            {copy.existingNotesLabel}
          </span>
          {notes.length === 0 ? (
            <p className="font-body text-body-sm text-on-surface-variant">{copy.emptyNotes}</p>
          ) : (
            <ul id="notes-list" className="flex flex-col gap-3">
              {notes.map((note) => (
                <li
                  key={note.id}
                  className="flex flex-col gap-1 rounded border border-outline-subtle bg-surface-elevated p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-label text-label-sm font-medium text-on-surface">
                      {note.author}
                    </span>
                    <span className="break-words font-mono text-mono-sm tabular-nums text-on-surface-variant">
                      {note.timestamp}
                    </span>
                  </div>
                  <p className="break-words font-body text-body-sm leading-relaxed text-on-surface-variant [overflow-wrap:anywhere]">
                    {note.text}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

import { useState } from 'react';
import { Bookmark, Copy, Download, Users } from 'lucide-react';
import { Button, Checkbox, Modal, useToast } from '@/components/ui';
import { resultsCopy } from '@/data/demoResults';
import { copyToClipboard } from '@/lib/clipboard';
import { cn } from '@/lib/cn';

export interface ResultsActionsProps {
  investigationId: string;
}

/**
 * Stitch action toolbar (Download Report, Copy Investigation ID, Save Investigation, Submit
 * Community Report) and the community-report confirmation dialog.
 *
 * Every action is an honest frontend-only demonstration: no report file is generated, the save
 * toggle is local to this view, and confirming the community dialog never sends or stores data.
 */
export function ResultsActions({ investigationId }: ResultsActionsProps) {
  const { toast } = useToast();
  const { toasts, modal } = resultsCopy;
  const [saved, setSaved] = useState(false);
  const [communityOpen, setCommunityOpen] = useState(false);
  const [redactionConfirmed, setRedactionConfirmed] = useState(false);

  function handleDownload() {
    toast(toasts.downloadUnavailable);
  }

  async function handleCopyId() {
    const copied = await copyToClipboard(investigationId);
    toast(copied ? toasts.copyIdSuccess : toasts.copyIdFailed, copied ? undefined : { variant: 'error' });
  }

  function handleToggleSave() {
    const next = !saved;
    setSaved(next);
    toast(next ? toasts.saved : toasts.unsaved);
  }

  function openCommunityModal() {
    setRedactionConfirmed(false);
    setCommunityOpen(true);
  }

  function closeCommunityModal() {
    setCommunityOpen(false);
    setRedactionConfirmed(false);
  }

  function handleConfirmCommunity() {
    closeCommunityModal();
    toast(toasts.communityNotSubmitted);
  }

  return (
    <>
      <div className="grid grid-cols-2 items-stretch gap-2 pt-2 max-sm:[&>button]:whitespace-normal sm:flex sm:flex-wrap sm:items-center">
        <Button
          id="download-report-btn"
          type="button"
          variant="primary"
          size="md"
          leftIcon={<Download className="h-4 w-4 shrink-0" aria-hidden="true" />}
          onClick={handleDownload}
          className="!px-3.5"
        >
          Download Report
        </Button>
        <Button
          id="copy-id-btn"
          type="button"
          variant="secondary"
          size="md"
          leftIcon={<Copy className="h-4 w-4 shrink-0 text-on-surface-variant" aria-hidden="true" />}
          onClick={handleCopyId}
          className="!px-3.5"
        >
          Copy Investigation ID
        </Button>
        <Button
          id="save-inv-btn"
          type="button"
          variant="secondary"
          size="md"
          aria-pressed={saved}
          leftIcon={
            <Bookmark
              className={cn(
                'h-4 w-4 shrink-0',
                saved ? 'fill-current text-on-surface' : 'text-on-surface-variant',
              )}
              aria-hidden="true"
            />
          }
          onClick={handleToggleSave}
          className="!px-3.5"
        >
          {saved ? 'Saved (Demo)' : 'Save Investigation'}
        </Button>
        <Button
          id="submit-community-btn"
          type="button"
          variant="secondary"
          size="md"
          leftIcon={<Users className="h-4 w-4 shrink-0 text-on-surface-variant" aria-hidden="true" />}
          onClick={openCommunityModal}
          className="!px-3.5"
        >
          Submit Community Report
        </Button>
      </div>

      <Modal
        open={communityOpen}
        onClose={closeCommunityModal}
        title={modal.title}
        size="md"
        footer={
          <>
            <Button
              id="cancel-community-btn"
              type="button"
              variant="secondary"
              size="md"
              onClick={closeCommunityModal}
            >
              {modal.cancelLabel}
            </Button>
            <Button
              id="confirm-community-btn"
              type="button"
              variant="primary"
              size="md"
              disabled={!redactionConfirmed}
              onClick={handleConfirmCommunity}
            >
              {modal.confirmLabel}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-gutter-md">
          <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
            Community submissions are marked{' '}
            <strong className="font-medium text-on-surface">Unverified</strong> until reviewed.
            Please confirm you have reviewed the artifact and removed any personal identifiers.
          </p>
          <p className="rounded border border-outline bg-surface-elevated px-gutter-md py-gutter-sm font-body text-body-sm leading-relaxed text-on-surface">
            {modal.demoNote}
          </p>
          <Checkbox
            id="confirm-redact-checkbox"
            variant="boxed"
            align="start"
            checked={redactionConfirmed}
            onChange={(event) => setRedactionConfirmed(event.target.checked)}
            label={
              <span className="font-body text-body-sm font-normal">{modal.checkboxLabel}</span>
            }
          />
        </div>
      </Modal>
    </>
  );
}

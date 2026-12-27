import { useState } from 'react';
import { Info } from 'lucide-react';
import { Button, IconButton, Modal } from '@/components/ui';
import type { CommunityReport } from '@/data/demoCommunityReports';
import { communityReportDetailCopy } from '@/data/demoCommunityReportDetail';
import { redactPii } from '@/lib/redaction';

export interface CommunityReportSummaryProps {
  report: CommunityReport;
}

/**
 * "Report Summary" metadata card from Stitch. The moderation status cell opens an accessible
 * demonstration-only dialog explaining that no real moderator, queue, or review exists.
 * "Risk Classification" is intentionally left unclassified instead of inventing a label.
 */
export function CommunityReportSummary({ report }: CommunityReportSummaryProps) {
  const [moderationOpen, setModerationOpen] = useState(false);
  const copy = communityReportDetailCopy.summary;
  const dialogCopy = communityReportDetailCopy.moderationDialog;

  return (
    <>
      <section
        id="report-summary"
        aria-label={copy.ariaLabel}
        className="divide-y divide-outline-subtle rounded-md border border-outline bg-surface"
      >
        <div className="flex flex-col gap-0.5 rounded-t-md bg-surface-elevated px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-2 sm:px-5 sm:py-3.5">
          <h2 className="font-title text-title-sm font-semibold text-on-surface">{copy.heading}</h2>
          <span id="summary-privacy-note" className="font-label text-label-sm text-on-surface-variant">
            {copy.privacyNote}
          </span>
        </div>

        <dl className="grid grid-cols-1 gap-3.5 p-4 sm:grid-cols-2 sm:gap-5 sm:p-5 lg:grid-cols-4">
          <div className="min-w-0">
            <dt className="font-label text-label-sm text-on-surface-variant">
              {copy.labels.id}
            </dt>
            <dd
              id="summary-report-id"
              className="mt-1 break-all font-mono text-mono-sm text-on-surface"
            >
              {report.id}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="font-label text-label-sm text-on-surface-variant">
              {copy.labels.category}
            </dt>
            <dd
              id="summary-category"
              className="mt-1 break-words font-body text-body-sm text-on-surface"
            >
              {report.category} · {report.submissionType}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="font-label text-label-sm text-on-surface-variant">
              {copy.labels.moderation}
            </dt>
            <dd className="mt-1 flex flex-wrap items-center gap-1.5 font-body text-body-sm text-on-surface">
              <span id="summary-moderation-status">
                {report.status}
                {copy.moderationSuffix}
              </span>
              <IconButton
                id="moderation-info-btn"
                icon={Info}
                label={copy.moderationInfoLabel}
                variant="ghost"
                size="sm"
                aria-haspopup="dialog"
                onClick={() => setModerationOpen(true)}
                className="min-h-11 min-w-11"
              />
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="font-label text-label-sm text-on-surface-variant">
              {copy.labels.risk}
            </dt>
            <dd
              id="summary-risk-value"
              className="mt-1 break-words font-body text-body-sm text-on-surface"
            >
              {copy.riskValue}
            </dd>
          </div>
        </dl>
      </section>

      <Modal
        open={moderationOpen}
        onClose={() => setModerationOpen(false)}
        title={dialogCopy.title}
        size="md"
        footer={
          <Button
            id="moderation-dialog-close-btn"
            type="button"
            variant="primary"
            size="md"
            onClick={() => setModerationOpen(false)}
            className="min-h-11"
          >
            {dialogCopy.closeLabel}
          </Button>
        }
      >
        <div className="flex flex-col gap-3">
          <div className="rounded border border-outline bg-surface-elevated p-4">
            <span className="font-label text-label-sm text-on-surface-variant">
              {dialogCopy.sourceLabel}
            </span>
            <p
              id="moderation-dialog-status"
              className="mt-1 font-label text-label-md font-medium text-on-surface"
            >
              {report.status}
              {copy.moderationSuffix}
            </p>
            <p
              id="moderation-dialog-notes"
              className="mt-2 break-words font-body text-body-sm leading-relaxed text-on-surface-variant [overflow-wrap:anywhere]"
            >
              {redactPii(report.moderationNotes)}
            </p>
          </div>
          <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
            {dialogCopy.notice}
          </p>
        </div>
      </Modal>
    </>
  );
}

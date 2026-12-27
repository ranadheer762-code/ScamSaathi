import { useMemo, type RefObject } from 'react';
import { ArrowUpRight, Check, Clock, Lock, X } from 'lucide-react';
import { Button, ButtonLink, Textarea } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { CommunityReport } from '@/data/demoCommunityReports';
import {
  adminModerationCopy,
  buildModerationAuditEntries,
  buildModerationRedactedView,
  mapFixtureStatusToQueueStatus,
  type LocalDemoAction,
  type ModerationDecision,
} from '@/data/demoAdminModeration';
import { ModerationStatusBadge } from '@/features/admin-moderation/AdminModerationBadges';

export interface AdminModerationReviewPanelProps {
  report: CommunityReport;
  headingRef: RefObject<HTMLHeadingElement | null>;
  localAction?: LocalDemoAction;
  localNotes: string[];
  inspected: boolean;
  onInspectedChange: (checked: boolean) => void;
  blockedMessage: string;
  onDecision: (decision: ModerationDecision) => void;
  noteDraft: string;
  onNoteDraftChange: (value: string) => void;
  noteError: string;
  noteStatus: string;
  onSaveNote: () => void;
}

const decisionBase =
  'flex min-h-11 w-full items-center justify-between gap-2 rounded px-3.5 text-left font-label text-label-sm font-medium leading-snug transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:h-9 lg:min-h-0';

/**
 * Report review panel from the approved Stitch design. Displays only synthetic fixture fields
 * and browser-local demo actions. It never fabricates moderator identity, timestamps, audit
 * records, automated passes, or verification claims.
 */
export function AdminModerationReviewPanel({
  report,
  headingRef,
  localAction,
  localNotes,
  inspected,
  onInspectedChange,
  blockedMessage,
  onDecision,
  noteDraft,
  onNoteDraftChange,
  noteError,
  noteStatus,
  onSaveNote,
}: AdminModerationReviewPanelProps) {
  const copy = adminModerationCopy.review;
  const view = useMemo(() => buildModerationRedactedView(report), [report]);
  const auditEntries = useMemo(
    () => buildModerationAuditEntries(report, localAction, localNotes),
    [report, localAction, localNotes],
  );
  const queueStatus = mapFixtureStatusToQueueStatus(report.status);

  const metadata = [
    { label: copy.metadata.category, value: report.category },
    { label: copy.metadata.submissionType, value: report.submissionType },
    { label: copy.metadata.submitted, value: report.dateLabel },
    { label: copy.metadata.region, value: report.region },
    { label: copy.metadata.language, value: report.language },
    { label: copy.metadata.similar, value: String(report.similarCount) },
  ];

  return (
    <section
      id="review-panel"
      aria-labelledby="review-panel-heading"
      className="overflow-hidden rounded-md border border-outline bg-surface"
    >
      <div className="flex flex-col gap-2 border-b border-outline bg-surface-elevated px-4 py-3.5 sm:px-5 sm:py-4 lg:flex-row lg:items-center lg:justify-between lg:gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <span
            id="panel-report-id"
            className="rounded-sm border border-outline bg-surface px-2.5 py-0.5 font-mono text-mono-sm font-medium text-on-surface"
          >
            {report.id}
          </span>
          <h2
            ref={headingRef}
            id="review-panel-heading"
            tabIndex={-1}
            className="rounded-sm font-title text-title-md font-semibold text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {copy.heading}
          </h2>
          <span
            id="panel-status-badge"
            aria-label={`${copy.fixtureStatusAriaPrefix}${queueStatus}`}
          >
            <ModerationStatusBadge status={queueStatus} />
          </span>
          {localAction ? (
            <span
              id="panel-demo-status"
              role="status"
              className="inline-flex items-center rounded-sm border border-primary/20 bg-primary/10 px-2 py-0.5 font-label text-label-sm text-primary"
            >
              {copy.demoStatusPrefix}
              {localAction.resultLabel}
            </span>
          ) : null}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between lg:justify-end">
          <span
            id="review-view-label"
            className="font-label text-label-sm text-on-surface-variant"
          >
            {copy.viewLabel}
          </span>
          <ButtonLink
            id="open-report-detail-link"
            to={`/community-reports/${report.id}`}
            variant="secondary"
            size="sm"
            rightIcon={<ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
            className="w-full whitespace-nowrap !px-3 max-lg:min-h-11 sm:w-auto"
          >
            {copy.openDetailLabel}
          </ButtonLink>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 p-4 sm:p-5 lg:grid-cols-12 lg:gap-6 lg:p-6">
        {/* Evidence Inspection */}
        <div
          data-review-block="evidence"
          className="order-1 flex min-w-0 flex-col gap-2 lg:order-none lg:col-span-7 lg:col-start-1 lg:row-start-1"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-title text-title-sm font-semibold text-on-surface">
              {copy.evidenceHeading}
            </h3>
            <span className="font-label text-label-sm text-on-surface-variant">
              {copy.evidenceTag}
            </span>
          </div>

          <p
            id="panel-evidence-summary"
            className="break-words font-body text-body-sm leading-relaxed text-on-surface"
          >
            {view.evidence}
          </p>

          <dl
            data-review-metadata
            className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-outline-subtle pt-2 font-body text-body-sm sm:grid-cols-3"
          >
            {metadata.map((item) => (
              <div key={item.label} className="min-w-0">
                <dt className="font-label text-label-sm text-on-surface-variant">
                  {item.label}
                </dt>
                <dd className="break-words text-on-surface">{item.value}</dd>
              </div>
            ))}
          </dl>

          <div className="rounded-md border border-outline bg-surface-elevated p-3">
            <h4 className="font-label text-label-sm font-semibold text-on-surface">
              {copy.evidenceLanesHeading}
            </h4>
            <dl className="mt-2 flex flex-col gap-2">
              <div data-evidence-lane="observed-facts">
                <dt className="font-label text-label-sm text-on-surface">
                  {copy.lanes.observedFacts}
                </dt>
                <dd className="break-words font-body text-body-sm text-on-surface-variant">
                  {view.lanes.observedFacts}
                </dd>
              </div>
              <div data-evidence-lane="analytical-observations">
                <dt className="font-label text-label-sm text-on-surface">
                  {copy.lanes.analyticalObservations}
                </dt>
                <dd className="break-words font-body text-body-sm text-on-surface-variant">
                  {view.lanes.analyticalObservations}
                </dd>
              </div>
              <div data-evidence-lane="external-intelligence">
                <dt className="font-label text-label-sm text-on-surface">
                  {copy.lanes.externalIntelligence}
                </dt>
                <dd className="break-words font-body text-body-sm text-on-surface-variant">
                  {view.lanes.externalIntelligence}
                </dd>
              </div>
              <div data-evidence-lane="community-claims">
                <dt className="font-label text-label-sm text-on-surface">
                  {copy.lanes.communityClaim}
                </dt>
                <dd className="break-words font-body text-body-sm text-on-surface-variant">
                  {view.lanes.communityClaim}
                </dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-col gap-1.5 pt-1">
            <label
              htmlFor="evidence-inspected-chk"
              className="relative flex min-h-11 cursor-pointer items-start gap-2.5 font-label text-label-sm text-on-surface"
            >
              <input
                id="evidence-inspected-chk"
                type="checkbox"
                checked={inspected}
                onChange={(event) => onInspectedChange(event.target.checked)}
                aria-describedby={blockedMessage ? 'decision-blocked-msg' : undefined}
                className="peer absolute left-0 top-0 z-10 h-11 w-11 cursor-pointer opacity-0"
              />
              <span
                aria-hidden="true"
                className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border border-outline bg-surface text-primary peer-checked:border-primary peer-checked:bg-primary peer-checked:text-on-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2"
              >
                {inspected ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
              </span>
              <span>{copy.inspectedLabel}</span>
            </label>
            {blockedMessage ? (
              <p
                id="decision-blocked-msg"
                role="alert"
                className="font-body text-body-sm text-on-surface"
              >
                {blockedMessage}
              </p>
            ) : null}
          </div>
        </div>

        {/* PII Redaction Preview */}
        <div
          data-review-block="pii"
          className="order-2 flex min-w-0 flex-col lg:order-none lg:col-span-7 lg:col-start-1 lg:row-start-2"
        >
          <div className="flex min-w-0 flex-col gap-2.5 rounded-md border border-outline bg-surface-elevated p-3.5 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                id="pii-preview-heading"
                className="font-label text-label-sm font-semibold text-on-surface"
              >
                {copy.piiHeading}
                <span className="hidden sm:inline">{copy.piiHeadingSuffix}</span>
              </span>
              <span className="inline-flex items-center gap-1 font-label text-label-sm text-on-surface-variant">
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{copy.piiMaskedLabel}</span>
              </span>
            </div>

            <p
              id="panel-redacted-text"
              className="break-words rounded border border-outline bg-surface p-3 font-mono text-mono-sm leading-relaxed text-on-surface [overflow-wrap:anywhere]"
            >
              &ldquo;{view.description}&rdquo;
            </p>

            {view.indicators.length > 0 ? (
              <p
                id="panel-masked-indicators"
                className="break-words font-body text-body-sm text-on-surface-variant [overflow-wrap:anywhere]"
              >
                <span className="font-label text-label-sm text-on-surface">
                  {copy.piiIndicatorsLabel}
                </span>{' '}
                <span className="font-mono text-mono-sm">{view.indicators.join(' · ')}</span>
              </p>
            ) : null}

            <p id="moderation-privacy-notice" className="font-body text-body-sm text-on-surface-variant">
              {copy.piiNotice}
            </p>
          </div>
        </div>

        {/* Moderation Decision */}
        <div
          data-review-block="decision"
          className="order-3 flex min-w-0 flex-col md:order-4 lg:order-none lg:col-span-5 lg:col-start-8 lg:row-start-1"
        >
          <div className="flex flex-col gap-3 rounded-md border border-outline bg-surface-elevated p-4">
            <h3 className="font-title text-title-sm font-semibold text-on-surface">
              {copy.decisionHeading}
            </h3>
            <p className="font-body text-body-sm text-on-surface-variant">
              {copy.decisionDescription}
            </p>

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                id="decision-approve-btn"
                data-decision="Approve for Community Feed"
                onClick={() => onDecision('Approve for Community Feed')}
                className={cn(
                  decisionBase,
                  'border border-primary bg-primary text-on-primary hover:border-primary-hover hover:bg-primary-hover',
                )}
              >
                <span>{copy.decisions.approve}</span>
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
              <button
                type="button"
                id="decision-review-btn"
                data-decision="Request Further Review"
                onClick={() => onDecision('Request Further Review')}
                className={cn(
                  decisionBase,
                  'border border-primary bg-surface text-on-surface hover:bg-surface-elevated',
                )}
              >
                <span>{copy.decisions.review}</span>
                <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
              <button
                type="button"
                id="decision-reject-btn"
                data-decision="Reject Submission"
                onClick={() => onDecision('Reject Submission')}
                className={cn(
                  decisionBase,
                  'border border-primary bg-surface text-on-surface hover:bg-surface-elevated',
                )}
              >
                <span>{copy.decisions.reject}</span>
                <X className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>

            {localAction ? (
              <div
                id="panel-demo-action"
                role="status"
                className="flex flex-col gap-1 rounded border border-outline bg-surface p-3"
              >
                <span className="font-label text-label-sm font-semibold text-on-surface">
                  {copy.demoActionLabel} {localAction.resultLabel}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant">
                  {copy.demoActionSuffix}
                </span>
              </div>
            ) : null}
          </div>
        </div>

        {/* Internal Moderation Notes */}
        <div
          data-review-block="notes"
          className="order-4 flex min-w-0 flex-col md:order-5 lg:order-none lg:col-span-5 lg:col-start-8 lg:row-start-2"
        >
          <div className="flex flex-col gap-3 rounded-md border border-outline bg-surface p-4">
            <Textarea
              id="mod-notes"
              label={copy.notesHeading}
              value={noteDraft}
              onChange={(event) => onNoteDraftChange(event.target.value)}
              placeholder={copy.notesPlaceholder}
              rows={3}
              error={noteError || undefined}
              aria-describedby={noteError ? 'mod-notes-error' : 'moderation-note-status'}
              className="min-h-[88px]"
            />
            {noteError ? (
              <p id="moderation-note-error-alert" role="alert" className="sr-only">
                {noteError}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                id="moderation-note-status"
                role="status"
                aria-live="polite"
                className="font-body text-body-sm text-on-surface-variant"
              >
                {noteStatus || copy.notesHint}
              </span>
              <Button
                id="save-note-btn"
                type="button"
                variant="secondary"
                size="sm"
                onClick={onSaveNote}
                className="max-lg:min-h-11"
              >
                {copy.saveNoteLabel}
              </Button>
            </div>
          </div>
        </div>

        {/* Audit History */}
        <div
          data-review-block="audit"
          className="order-5 flex min-w-0 flex-col gap-2.5 md:order-3 lg:order-none lg:col-span-7 lg:col-start-1 lg:row-start-3"
        >
          <h3 className="font-title text-title-sm font-semibold text-on-surface">
            {copy.auditHeading}
          </h3>
          <ol
            id="panel-audit-list"
            className="flex flex-col gap-3 rounded-md border border-outline bg-surface p-4"
          >
            {auditEntries.map((entry) => (
              <li key={entry.id} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className={cn(
                    'mt-1 h-2 w-2 shrink-0 rounded-full',
                    entry.primary ? 'bg-primary' : 'bg-on-surface-variant',
                  )}
                />
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="break-words font-label text-label-sm text-on-surface">
                    {entry.title}
                  </span>
                  <span className="break-words font-body text-body-sm text-on-surface-variant">
                    {entry.detail}
                  </span>
                </div>
              </li>
            ))}
          </ol>
          <p
            id="moderation-audit-notice"
            className="font-body text-body-sm text-on-surface-variant"
          >
            {copy.auditNotice}
          </p>
        </div>
      </div>
    </section>
  );
}

import { SearchX } from 'lucide-react';
import { Button, EmptyState } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { CommunityReport } from '@/data/demoCommunityReports';
import {
  adminModerationCopy,
  deriveEvidenceStatus,
  mapFixtureStatusToQueueStatus,
} from '@/data/demoAdminModeration';
import {
  EvidenceStatusBadge,
  ModerationStatusBadge,
} from '@/features/admin-moderation/AdminModerationBadges';

export interface AdminModerationQueueProps {
  reports: CommunityReport[];
  selectedId: string;
  onSelect: (id: string) => void;
  onResetFilters: () => void;
}

/**
 * Moderation queue from the approved Stitch design: six-column table at md+ and stacked
 * record cards below md. Every row/card is a synthetic fixture; statuses are demonstration
 * moderation states, not verdicts or verification results.
 */
export function AdminModerationQueue({
  reports,
  selectedId,
  onSelect,
  onResetFilters,
}: AdminModerationQueueProps) {
  const { queue } = adminModerationCopy;

  function reviewButtonClass(selected: boolean, variant: 'table' | 'card') {
    return cn(
      'inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded border font-label text-label-sm font-medium transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
      variant === 'table'
        ? 'min-h-11 min-w-11 px-2 lg:h-8 lg:min-h-0 lg:min-w-0 lg:px-2.5'
        : 'min-h-11 min-w-11 px-3.5',
      selected
        ? 'border-primary bg-primary text-on-primary hover:border-primary-hover hover:bg-primary-hover'
        : 'border-outline bg-surface text-on-surface hover:bg-surface-elevated',
    );
  }

  if (reports.length === 0) {
    return (
      <section id="moderation-queue" aria-label={queue.ariaLabel} className="flex flex-col gap-3">
        <div id="moderation-empty-state">
          <EmptyState
            icon={SearchX}
            title={queue.emptyHeading}
            description={queue.emptyBody}
            action={
              <Button
                id="moderation-empty-reset-btn"
                type="button"
                variant="secondary"
                size="sm"
                onClick={onResetFilters}
                className="!px-3.5 max-lg:min-h-11"
              >
                {queue.resetLabel}
              </Button>
            }
          />
        </div>
      </section>
    );
  }

  return (
    <section id="moderation-queue" aria-label={queue.ariaLabel} className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2 md:sr-only">
        <h2 id="moderation-queue-heading" className="font-title text-title-md font-semibold text-on-surface">
          {queue.mobileHeading}
        </h2>
        <span
          id="moderation-queue-count"
          className="font-label text-label-sm tabular-nums text-on-surface-variant"
        >
          {reports.length}
          {queue.reportCountSuffix}
        </span>
      </div>

      {/* Desktop and tablet table */}
      <div
        id="moderation-table-wrap"
        className="hidden overflow-x-auto rounded-md border border-outline bg-surface md:block"
      >
        <table
          aria-label={queue.tableAriaLabel}
          className="w-full border-collapse text-left"
        >
          <caption className="sr-only">{queue.tableCaption}</caption>
          <thead>
            <tr className="border-b border-outline bg-surface-elevated">
              <th
                scope="col"
                className="whitespace-nowrap px-1.5 py-3 font-label text-label-sm text-on-surface-variant lg:px-4 lg:tracking-wider"
              >
                {queue.columns.id}
              </th>
              <th
                scope="col"
                className="whitespace-nowrap px-1.5 py-3 font-label text-label-sm text-on-surface-variant lg:px-4 lg:tracking-wider"
              >
                {queue.columns.category}
              </th>
              <th
                scope="col"
                className="whitespace-nowrap px-1.5 py-3 font-label text-label-sm text-on-surface-variant lg:px-4 lg:tracking-wider"
              >
                {queue.columns.date}
              </th>
              <th
                scope="col"
                className="whitespace-nowrap px-1.5 py-3 font-label text-label-sm text-on-surface-variant lg:px-4 lg:tracking-wider"
              >
                {queue.columns.evidence}
              </th>
              <th
                scope="col"
                className="whitespace-nowrap px-1.5 py-3 font-label text-label-sm text-on-surface-variant lg:px-4 lg:tracking-wider"
              >
                {queue.columns.status}
              </th>
              <th
                scope="col"
                className="whitespace-nowrap px-1.5 py-3 text-right font-label text-label-sm text-on-surface-variant lg:px-4 lg:tracking-wider"
              >
                {queue.columns.action}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-subtle bg-surface">
            {reports.map((report) => {
              const selected = report.id === selectedId;
              const queueStatus = mapFixtureStatusToQueueStatus(report.status);
              const evidenceStatus = deriveEvidenceStatus(report);
              return (
                <tr
                  key={report.id}
                  data-moderation-row={report.id}
                  className={cn(
                    selected
                      ? 'bg-surface-elevated'
                      : 'transition-colors duration-150 hover:bg-surface-elevated/60',
                  )}
                >
                  <td className="whitespace-nowrap px-1.5 py-3.5 font-mono text-mono-sm font-medium text-on-surface lg:px-4">
                    {report.id}
                  </td>
                  <td className="whitespace-nowrap px-1.5 py-3.5 font-body text-body-sm text-on-surface lg:px-4">
                    {report.category}
                  </td>
                  <td className="whitespace-nowrap px-1.5 py-3.5 font-body text-body-sm tabular-nums text-on-surface-variant lg:px-4">
                    {report.dateLabel}
                  </td>
                  <td className="whitespace-nowrap px-1.5 py-3.5 lg:px-4">
                    <EvidenceStatusBadge status={evidenceStatus} />
                  </td>
                  <td className="whitespace-nowrap px-1.5 py-3.5 lg:px-4">
                    <ModerationStatusBadge status={queueStatus} />
                  </td>
                  <td className="whitespace-nowrap px-1.5 py-3.5 text-right lg:px-4">
                    <button
                      type="button"
                      data-review-report={report.id}
                      aria-pressed={selected}
                      aria-controls="review-panel"
                      aria-label={`${queue.reviewAriaPrefix}${report.id}`}
                      onClick={() => onSelect(report.id)}
                      className={reviewButtonClass(selected, 'table')}
                    >
                      {selected ? queue.reviewingLabel : queue.reviewLabel}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked cards */}
      <div id="moderation-cards" className="flex flex-col gap-3 md:hidden">
        <ul className="flex flex-col gap-3">
          {reports.map((report) => {
            const selected = report.id === selectedId;
            const queueStatus = mapFixtureStatusToQueueStatus(report.status);
            const evidenceStatus = deriveEvidenceStatus(report);
            return (
              <li key={report.id}>
                <article
                  data-moderation-card={report.id}
                  className={cn(
                    'flex flex-col gap-2.5 rounded-md border p-4 transition-colors duration-150',
                    selected
                      ? 'border-primary/40 bg-surface-elevated'
                      : 'border-outline bg-surface',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-col">
                      <span className="font-mono text-mono-sm font-medium text-on-surface">
                        {report.id}
                      </span>
                      <span className="font-body text-body-sm tabular-nums text-on-surface-variant">
                        {report.dateLabel}
                      </span>
                    </div>
                    <button
                      type="button"
                      data-review-report={report.id}
                      aria-pressed={selected}
                      aria-controls="review-panel"
                      aria-label={`${queue.reviewAriaPrefix}${report.id}`}
                      onClick={() => onSelect(report.id)}
                      className={reviewButtonClass(selected, 'card')}
                    >
                      {selected ? queue.reviewingLabel : queue.reviewLabel}
                    </button>
                  </div>

                  <p className="font-body text-body-md font-medium text-on-surface">
                    {report.category}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 border-t border-outline-subtle pt-2">
                    <EvidenceStatusBadge status={evidenceStatus} prefix={queue.evidencePrefix} />
                    <ModerationStatusBadge status={queueStatus} />
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

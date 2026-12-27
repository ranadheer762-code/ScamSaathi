import { ArrowDown, ArrowUp, ArrowUpDown, SearchX } from 'lucide-react';
import { Button } from '@/components/ui';
import { cn } from '@/lib/cn';
import {
  communityReportsCopy,
  type CommunityReport,
  type ReportSortDirection,
} from '@/data/demoCommunityReports';
import { ReportStatusBadge } from '@/features/community-reports/CommunityReportStatusBadge';

export interface CommunityReportListProps {
  reports: CommunityReport[];
  selectedId: string | null;
  sort: ReportSortDirection;
  onToggleDateSort: () => void;
  onView: (id: string) => void;
  onResetFilters: () => void;
}

/**
 * Community Reports list from the approved Stitch design.
 *
 * Desktop (`lg+`) renders the eight-column report table with a sortable Reported Date header;
 * below `lg` each report renders as the approved Stitch stacked card. Every row/card is a
 * synthetic demonstration record and its Review Status is a moderation state, not a verdict.
 */
export function CommunityReportList({
  reports,
  selectedId,
  sort,
  onToggleDateSort,
  onView,
  onResetFilters,
}: CommunityReportListProps) {
  const { records, filters } = communityReportsCopy;

  function actionLabel(report: CommunityReport) {
    return report.id === selectedId ? records.viewingLabel : records.viewLabel;
  }

  function actionClass(selected: boolean, variant: 'table' | 'card') {
    return cn(
      'inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded border font-label text-label-sm font-medium transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
      variant === 'table' ? 'h-8 px-2.5' : 'h-9 px-3 max-sm:min-h-11',
      selected
        ? 'border-primary bg-primary text-on-primary'
        : 'border-outline bg-surface text-on-surface hover:bg-surface-elevated',
    );
  }

  const dateAriaSort = sort === 'oldest' ? 'ascending' : 'descending';

  return (
    <section
      id="cr-records"
      aria-label={records.sectionAriaLabel}
      className="flex flex-col gap-4"
    >
      {reports.length === 0 ? (
        <div
          id="cr-empty-state"
          className="flex flex-col items-center gap-2 rounded-md border border-outline px-6 py-12 text-center"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-outline bg-surface-elevated text-on-surface-variant">
            <SearchX className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="font-title text-title-md text-on-surface">{filters.emptyHeading}</h2>
          <p className="max-w-md font-body text-body-sm leading-relaxed text-on-surface-variant">
            {filters.emptyBody}
          </p>
          <Button
            id="cr-empty-reset-btn"
            type="button"
            variant="secondary"
            size="sm"
            onClick={onResetFilters}
            className="mt-1 !px-3.5"
          >
            {filters.resetFiltersLabel}
          </Button>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div
            id="cr-table-wrap"
            className="hidden overflow-x-auto rounded-md border border-outline bg-surface lg:block"
          >
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">{records.tableCaption}</caption>
              <thead>
                <tr className="border-b border-outline bg-surface-elevated">
                  <th
                    scope="col"
                    className="whitespace-nowrap px-3 py-3 font-label text-label-sm text-on-surface-variant"
                  >
                    {records.columns.id}
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-3 font-label text-label-sm text-on-surface-variant"
                  >
                    {records.columns.title}
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-3 py-3 font-label text-label-sm text-on-surface-variant"
                  >
                    {records.columns.category}
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-3 py-3 font-label text-label-sm text-on-surface-variant"
                  >
                    {records.columns.type}
                  </th>
                  <th
                    scope="col"
                    aria-sort={dateAriaSort}
                    className="whitespace-nowrap px-3 py-3 font-label text-label-sm text-on-surface-variant"
                  >
                    <button
                      type="button"
                      id="sort-reported-date"
                      onClick={onToggleDateSort}
                      aria-label={
                        sort === 'oldest' ? records.sortDateDesc : records.sortDateAsc
                      }
                      className="inline-flex items-center gap-1 rounded font-label text-label-sm text-on-surface-variant transition-colors duration-state-change hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <span>{records.columns.date}</span>
                      {sort === 'oldest' ? (
                        <ArrowUp className="h-3 w-3 shrink-0" aria-hidden="true" />
                      ) : sort === 'newest' ? (
                        <ArrowDown className="h-3 w-3 shrink-0" aria-hidden="true" />
                      ) : (
                        <ArrowUpDown className="h-3 w-3 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-3 py-3 font-label text-label-sm text-on-surface-variant"
                  >
                    {records.columns.status}
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-3 py-3 text-right font-label text-label-sm text-on-surface-variant"
                  >
                    {records.columns.similar}
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-3 py-3 text-right font-label text-label-sm text-on-surface-variant"
                  >
                    {records.columns.action}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-subtle bg-surface">
                {reports.map((report) => {
                  const selected = report.id === selectedId;
                  return (
                    <tr
                      key={report.id}
                      data-report-row={report.id}
                      className={cn(
                        selected
                          ? 'bg-surface-elevated'
                          : 'transition-colors duration-150 hover:bg-surface-elevated/60',
                      )}
                    >
                      <td className="whitespace-nowrap px-3 py-3.5 align-top font-mono text-mono-sm font-medium text-on-surface">
                        {report.id}
                      </td>
                      <td className="max-w-[260px] px-3 py-3.5 align-top font-body text-body-sm font-medium text-on-surface">
                        {report.title}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 align-top font-body text-body-sm text-on-surface-variant">
                        {report.category}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 align-top font-body text-body-sm text-on-surface-variant">
                        {report.submissionType}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 align-top font-body text-body-sm tabular-nums text-on-surface-variant">
                        {report.dateLabel}
                      </td>
                      <td className="px-3 py-3.5 align-top">
                        <ReportStatusBadge status={report.status} />
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-right align-top font-mono text-mono-sm tabular-nums text-on-surface">
                        {report.similarCount}
                      </td>
                      <td className="px-3 py-3.5 text-right align-top">
                        <button
                          type="button"
                          data-view-report={report.id}
                          aria-expanded={selected}
                          aria-controls="cr-detail-panel"
                          aria-label={`${records.viewAriaPrefix}${report.id}`}
                          onClick={() => onView(report.id)}
                          className={actionClass(selected, 'table')}
                        >
                          <span>{actionLabel(report)}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile and tablet stacked cards */}
          <ul
            id="cr-cards"
            aria-label={records.cardsAriaLabel}
            className="flex flex-col gap-gutter-md lg:hidden"
          >
            {reports.map((report) => {
              const selected = report.id === selectedId;
              return (
                <li key={report.id}>
                  <article
                    data-report-card={report.id}
                    className={cn(
                      'flex flex-col gap-gutter-sm rounded-md border p-gutter-lg transition-colors duration-150',
                      selected
                        ? 'border-primary/40 bg-surface-elevated'
                        : 'border-outline bg-surface',
                    )}
                  >
                    <div className="flex items-start justify-between gap-gutter-sm">
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="font-mono text-mono-sm font-medium text-on-surface">
                          {report.id}
                        </span>
                        <span className="font-body text-body-sm tabular-nums text-on-surface-variant">
                          {report.dateLabel}
                        </span>
                      </div>
                      <button
                        type="button"
                        data-view-report={report.id}
                        aria-expanded={selected}
                        aria-controls="cr-detail-panel"
                        aria-label={`${records.viewAriaPrefix}${report.id}`}
                        onClick={() => onView(report.id)}
                        className={actionClass(selected, 'card')}
                      >
                        <span>{actionLabel(report)}</span>
                      </button>
                    </div>

                    <div className="flex min-w-0 flex-col gap-1">
                      <h3 className="font-body text-body-md font-medium leading-snug text-on-surface">
                        {report.title}
                      </h3>
                      <span className="font-body text-body-sm text-on-surface-variant">
                        {report.category} · {report.submissionType}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-outline-subtle pt-gutter-sm">
                      <ReportStatusBadge status={report.status} />
                      <span className="font-mono text-mono-sm tabular-nums text-on-surface-variant">
                        {report.similarCount}
                        {records.similarSuffix}
                      </span>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}

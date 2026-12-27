import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import {
  communityReportDetailCopy,
  type RelatedCommunityReport,
} from '@/data/demoCommunityReportDetail';
import { ReportStatusBadge } from '@/features/community-reports/CommunityReportStatusBadge';

export interface CommunityReportRelatedProps {
  items: RelatedCommunityReport[];
}

const linkClass =
  'inline-flex min-h-11 items-center gap-1 font-mono text-mono-sm font-medium text-on-surface underline decoration-outline underline-offset-2 transition-colors duration-state-change hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary';

/**
 * "Related Community Reports" section from Stitch. Relations are derived from matching
 * synthetic fixture fields only; every link targets another existing record in the demo
 * dataset. No similarity score is computed or implied.
 */
export function CommunityReportRelated({ items }: CommunityReportRelatedProps) {
  const copy = communityReportDetailCopy.related;

  return (
    <section
      id="report-related-section"
      aria-label={copy.ariaLabel}
      className="flex flex-col gap-3 lg:col-span-7"
    >
      <div className="flex flex-col gap-1">
        <h2 className="font-title text-title-md font-semibold text-on-surface">{copy.heading}</h2>
        <p className="font-body text-body-sm text-on-surface-variant">{copy.note}</p>
      </div>

      {items.length === 0 ? (
        <p className="rounded-md border border-outline bg-surface px-4 py-4 font-body text-body-sm text-on-surface-variant">
          {copy.empty}
        </p>
      ) : (
        <>
          {/* Tablet and desktop table */}
          <div
            id="related-table-wrap"
            className="hidden overflow-x-auto rounded-md border border-outline bg-surface sm:block"
          >
            <table className="w-full min-w-[560px] border-collapse text-left sm:min-w-0">
              <caption className="sr-only">{copy.caption}</caption>
              <thead>
                <tr className="border-b border-outline bg-surface-elevated">
                  <th
                    scope="col"
                    className="whitespace-nowrap px-4 py-3 font-label text-label-sm text-on-surface-variant"
                  >
                    {copy.columns.id}
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 font-label text-label-sm text-on-surface-variant"
                  >
                    {copy.columns.relation}
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-4 py-3 font-label text-label-sm text-on-surface-variant"
                  >
                    {copy.columns.status}
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-4 py-3 font-label text-label-sm text-on-surface-variant"
                  >
                    {copy.columns.submitted}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-subtle">
                {items.map(({ report, relation }) => (
                  <tr key={report.id}>
                    <td className="whitespace-nowrap px-4 py-2.5">
                      <Link
                        id={`related-link-${report.id}`}
                        to={`/community-reports/${report.id}`}
                        aria-label={`${copy.openLabelPrefix}${report.id}`}
                        className={linkClass}
                      >
                        {report.id}
                        <ArrowUpRight
                          className="h-3.5 w-3.5 shrink-0 text-on-surface-variant"
                          aria-hidden="true"
                        />
                      </Link>
                    </td>
                    <td className="break-words px-4 py-3 font-body text-body-sm text-on-surface [overflow-wrap:anywhere]">
                      {relation}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <ReportStatusBadge status={report.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-body text-body-sm tabular-nums text-on-surface-variant">
                      {report.dateLabel}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div id="related-mobile-cards" className="flex flex-col gap-3 sm:hidden">
            {items.map(({ report, relation }) => (
              <article
                key={report.id}
                className="flex flex-col gap-2.5 rounded-md border border-outline bg-surface p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <Link
                    id={`related-card-link-${report.id}`}
                    to={`/community-reports/${report.id}`}
                    aria-label={`${copy.openLabelPrefix}${report.id}`}
                    className={linkClass}
                  >
                    {report.id}
                    <ArrowUpRight
                      className="h-3.5 w-3.5 shrink-0 text-on-surface-variant"
                      aria-hidden="true"
                    />
                  </Link>
                  <span className="font-body text-body-sm tabular-nums text-on-surface-variant">
                    {report.dateLabel}
                  </span>
                </div>
                <p className="break-words font-body text-body-sm text-on-surface [overflow-wrap:anywhere]">
                  {relation}
                </p>
                <div className="flex items-center border-t border-outline-subtle pt-2">
                  <ReportStatusBadge status={report.status} />
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

import { Copy } from 'lucide-react';
import { IconButton, useToast } from '@/components/ui';
import {
  communityReportDetailCopy,
  type ReportIndicatorRow,
} from '@/data/demoCommunityReportDetail';
import { copyToClipboard } from '@/lib/clipboard';

export interface CommunityReportIndicatorsProps {
  rows: ReportIndicatorRow[];
}

const statusChipClass =
  'inline-flex items-center whitespace-nowrap rounded-sm border border-outline bg-surface-elevated px-2 py-0.5 font-label text-label-sm text-on-surface-variant';

/**
 * "Extracted Indicators" section from Stitch. Indicators are re-redacted by the data helper
 * before reaching this component. Every copy button copies the masked value only and reports
 * clipboard failures honestly. The table renders from `sm` up; mobile uses stacked cards.
 */
export function CommunityReportIndicators({ rows }: CommunityReportIndicatorsProps) {
  const { toast } = useToast();
  const copy = communityReportDetailCopy.indicators;
  const countLabel = `${rows.length} ${rows.length === 1 ? 'indicator' : 'indicators'} · PII masked`;

  async function handleCopy(row: ReportIndicatorRow) {
    const copied = await copyToClipboard(row.masked);
    toast(copied ? copy.copiedToast : copy.copyFailedToast, copied ? undefined : { variant: 'error' });
  }

  return (
    <section
      id="report-indicators-section"
      aria-label={copy.ariaLabel}
      className="flex flex-col gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-title text-title-md font-semibold text-on-surface">{copy.heading}</h2>
        <span
          id="indicators-count-label"
          className="font-label text-label-sm text-on-surface-variant"
        >
          {countLabel}
        </span>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-md border border-outline bg-surface px-4 py-4 font-body text-body-sm text-on-surface-variant">
          {copy.empty}
        </p>
      ) : (
        <>
          <p className="font-body text-body-sm text-on-surface-variant">{copy.copyNote}</p>

          {/* Tablet and desktop table */}
          <div
            id="indicators-table-wrap"
            className="hidden overflow-x-auto rounded-md border border-outline bg-surface sm:block"
          >
            <table className="w-full min-w-[600px] border-collapse text-left sm:min-w-0">
              <caption className="sr-only">{copy.caption}</caption>
              <thead>
                <tr className="border-b border-outline bg-surface-elevated">
                  <th
                    scope="col"
                    className="whitespace-nowrap px-3 py-3 font-label text-label-sm text-on-surface-variant lg:px-4"
                  >
                    {copy.columns.type}
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-3 font-label text-label-sm text-on-surface-variant lg:px-4"
                  >
                    {copy.columns.value}
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-3 py-3 font-label text-label-sm text-on-surface-variant lg:px-4"
                  >
                    {copy.columns.status}
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-3 font-label text-label-sm text-on-surface-variant lg:px-4"
                  >
                    {copy.columns.redaction}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-subtle">
                {rows.map((row, index) => (
                  <tr key={row.id}>
                    <th
                      scope="row"
                      className="whitespace-nowrap px-3 py-3 font-label text-label-sm font-medium text-on-surface lg:px-4"
                    >
                      {row.typeLabel}
                    </th>
                    <td className="px-3 py-3 lg:px-4">
                      <div className="flex items-start justify-between gap-2">
                        <span
                          id={`indicator-value-${index}`}
                          className="min-w-0 break-all font-mono text-mono-sm text-on-surface"
                        >
                          {row.masked}
                        </span>
                        <IconButton
                          id={`copy-indicator-table-${index}`}
                          icon={Copy}
                          label={`${copy.copyLabelPrefix}${index + 1}: ${row.masked}`}
                          variant="secondary"
                          size="sm"
                          onClick={() => handleCopy(row)}
                          className="min-h-11 min-w-11"
                        />
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 lg:px-4">
                      <span className={statusChipClass}>{row.statusLabel}</span>
                    </td>
                    <td className="px-3 py-3 font-body text-body-sm text-on-surface-variant lg:whitespace-nowrap lg:px-4">
                      {row.redactionLabel}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile stacked cards */}
          <div id="indicators-cards" className="flex flex-col gap-3 sm:hidden">
            {rows.map((row, index) => (
              <article
                key={row.id}
                className="flex flex-col gap-2.5 rounded-md border border-outline bg-surface p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm font-medium text-on-surface">
                    {row.typeLabel}
                  </span>
                  <span className={statusChipClass}>{row.statusLabel}</span>
                </div>
                <div className="flex items-start justify-between gap-2">
                  <p
                    id={`indicator-card-value-${index}`}
                    className="min-w-0 break-all font-mono text-mono-sm text-on-surface"
                  >
                    {row.masked}
                  </p>
                  <IconButton
                    id={`copy-indicator-card-${index}`}
                    icon={Copy}
                    label={`${copy.copyLabelPrefix}${index + 1}: ${row.masked}`}
                    variant="secondary"
                    size="sm"
                    onClick={() => handleCopy(row)}
                    className="min-h-11 min-w-11"
                  />
                </div>
                <div className="border-t border-outline-subtle pt-2 font-body text-body-sm text-on-surface-variant">
                  {copy.redactionPrefix}
                  {row.redactionLabel}
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

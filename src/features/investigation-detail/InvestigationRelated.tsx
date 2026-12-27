import { Link } from 'react-router-dom';
import { Badge, type BadgeVariant, buttonClassName } from '@/components/ui';
import type { RiskClassification } from '@/data/demoOverview';
import {
  detailCopy,
  type DetailRelatedCase,
} from '@/data/demoInvestigationDetail';

export interface InvestigationRelatedProps {
  related: DetailRelatedCase[];
}

const riskBadgeVariants: Record<RiskClassification, BadgeVariant> = {
  'High Risk': 'high-risk',
  Suspicious: 'suspicious',
  Inconclusive: 'inconclusive',
  'Low Evidence of Risk': 'low-evidence',
};

/**
 * "Related Investigations" section from Stitch. The six-column table is shown from `xl`
 * upward; below that breakpoint (including tablet and mobile, where the Stitch prototype table
 * clips) each related record renders as a stacked card. Every "View Investigation" action opens
 * the existing /investigations/:id detail route for another synthetic record in this dataset.
 */
export function InvestigationRelated({ related }: InvestigationRelatedProps) {
  const { related: copy } = detailCopy;

  return (
    <section
      aria-label={copy.ariaLabel}
      className="flex flex-col gap-4 border-t border-outline-subtle pt-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-title text-title-md font-semibold tracking-tight text-on-surface">
          {copy.heading}
        </h2>
        <span className="font-body text-body-sm text-on-surface-variant">{copy.helper}</span>
      </div>

      {related.length === 0 ? (
        <div
          id="related-empty"
          className="rounded-md border border-outline px-6 py-8 text-center"
        >
          <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
            {copy.empty}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop: Stitch related investigations table */}
          <div
            id="related-table-wrap"
            className="hidden overflow-x-auto rounded-md border border-outline bg-surface xl:block"
          >
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">{copy.caption}</caption>
              <thead>
                <tr className="border-b border-outline bg-surface-elevated">
                  <th
                    scope="col"
                    className="whitespace-nowrap px-4 py-3 font-label text-label-sm text-on-surface-variant"
                  >
                    {copy.columns.caseId}
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 font-label text-label-sm text-on-surface-variant"
                  >
                    {copy.columns.sharedIndicator}
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 font-label text-label-sm text-on-surface-variant"
                  >
                    {copy.columns.whyRelated}
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-4 py-3 font-label text-label-sm text-on-surface-variant"
                  >
                    {copy.columns.risk}
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-4 py-3 font-label text-label-sm text-on-surface-variant"
                  >
                    {copy.columns.date}
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-4 py-3 text-right font-label text-label-sm text-on-surface-variant"
                  >
                    {copy.columns.action}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-subtle font-body text-body-sm">
                {related.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors duration-150 hover:bg-surface-elevated/60"
                  >
                    <td className="whitespace-nowrap px-4 py-3.5 align-middle font-mono text-mono-sm font-medium text-on-surface">
                      {item.id}
                    </td>
                    <td className="break-words px-4 py-3.5 align-middle font-mono text-mono-sm text-on-surface [overflow-wrap:anywhere]">
                      {item.sharedIndicator}
                    </td>
                    <td className="px-4 py-3.5 align-middle text-on-surface-variant">
                      {item.whyRelated}
                    </td>
                    <td className="px-4 py-3.5 align-middle">
                      <Badge variant={riskBadgeVariants[item.risk]} size="md">
                        {item.risk}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 align-middle tabular-nums text-on-surface-variant">
                      {item.date}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right align-middle">
                      <Link
                        to={`/investigations/${item.id}`}
                        aria-label={`View investigation ${item.id}`}
                        className={buttonClassName({
                          variant: 'secondary',
                          size: 'sm',
                          className: '!px-3',
                        })}
                      >
                        {copy.actionLabel}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tablet and mobile: stacked related-case cards */}
          <ul
            id="related-mobile-list"
            aria-label={copy.caption}
            className="flex flex-col gap-4 xl:hidden"
          >
            {related.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-3 rounded-md border border-outline bg-surface p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="break-all font-mono text-mono-sm font-medium text-on-surface">
                    {item.id}
                  </span>
                  <Badge variant={riskBadgeVariants[item.risk]} size="md">
                    {item.risk}
                  </Badge>
                </div>
                <div className="min-w-0">
                  <span className="font-label text-label-sm text-on-surface-variant">
                    {copy.mobileLabels.sharedIndicator}
                  </span>
                  <p className="mt-0.5 break-words font-mono text-mono-sm text-on-surface [overflow-wrap:anywhere]">
                    {item.sharedIndicator}
                  </p>
                </div>
                <div className="min-w-0">
                  <span className="font-label text-label-sm text-on-surface-variant">
                    {copy.mobileLabels.whyRelated}
                  </span>
                  <p className="mt-0.5 font-body text-body-sm leading-relaxed text-on-surface-variant">
                    {item.whyRelated}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-body text-body-sm tabular-nums text-on-surface-variant">
                    <span className="font-label text-label-sm">
                      {copy.mobileLabels.date}:{' '}
                    </span>
                    {item.date}
                  </span>
                  <Link
                    to={`/investigations/${item.id}`}
                    aria-label={`View investigation ${item.id}`}
                    className={buttonClassName({
                      variant: 'secondary',
                      size: 'sm',
                      className: '!px-3',
                    })}
                  >
                    {copy.actionLabel}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

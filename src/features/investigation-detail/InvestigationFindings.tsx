import { cn } from '@/lib/cn';
import {
  detailCopy,
  type DemoInvestigationDetailRecord,
  type DetailSeverity,
} from '@/data/demoInvestigationDetail';

export interface InvestigationFindingsProps {
  record: DemoInvestigationDetailRecord;
}

const severityTone: Record<DetailSeverity, string> = {
  Elevated: 'border-primary/20 bg-primary/10 text-primary',
  Moderate: 'border-outline bg-primary-container text-on-surface',
};

function SeverityBadge({ severity }: { severity: DetailSeverity }) {
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-sm border px-2.5 py-0.5 font-label text-label-sm',
        severityTone[severity],
      )}
    >
      {severity}
    </span>
  );
}

/**
 * "Investigation Findings" section from the Stitch reference.
 *
 * The five-column table is shown from `md` upward (wrapping cells keep it inside 720px at
 * tablet); below `md` each finding renders as a stacked card so evidence and explanations stay
 * readable at 390px. The four evidence-lane cards mirror Stitch's layout while giving each
 * required category its own clearly separated card.
 */
export function InvestigationFindings({ record }: InvestigationFindingsProps) {
  const { findings } = detailCopy;
  const count = record.findings.length;
  const countLabel = `${findings.countPrefix}${count}${
    count === 1 ? findings.countOneSuffix : findings.countSuffix
  }`;

  return (
    <section
      aria-label={findings.ariaLabel}
      className="flex flex-col gap-4 border-t border-outline-subtle pt-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-title text-title-md font-semibold tracking-tight text-on-surface">
          {findings.heading}
        </h2>
        <span id="findings-count" className="font-body text-body-sm text-on-surface-variant">
          {countLabel}
        </span>
      </div>

      {/* Tablet and desktop findings table */}
      <div
        id="findings-table-wrap"
        className="hidden overflow-x-auto rounded-md border border-outline bg-surface md:block"
      >
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">{findings.caption}</caption>
          <thead>
            <tr className="border-b border-outline bg-surface-elevated">
              <th
                scope="col"
                className="px-4 py-3 font-label text-label-sm text-on-surface-variant"
              >
                {findings.columns.indicator}
              </th>
              <th
                scope="col"
                className="px-4 py-3 font-label text-label-sm text-on-surface-variant"
              >
                {findings.columns.evidence}
              </th>
              <th
                scope="col"
                className="whitespace-nowrap px-4 py-3 font-label text-label-sm text-on-surface-variant"
              >
                {findings.columns.severity}
              </th>
              <th
                scope="col"
                className="whitespace-nowrap px-4 py-3 font-label text-label-sm text-on-surface-variant"
              >
                {findings.columns.confidence}
              </th>
              <th
                scope="col"
                className="px-4 py-3 font-label text-label-sm text-on-surface-variant"
              >
                {findings.columns.explanation}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-subtle font-body text-body-sm">
            {record.findings.map((finding) => (
              <tr key={finding.id}>
                <td className="px-4 py-4 align-top font-medium text-on-surface">
                  {finding.indicator}
                </td>
                <td className="break-words px-4 py-4 align-top font-mono text-mono-sm text-on-surface [overflow-wrap:anywhere]">
                  {finding.evidence}
                </td>
                <td className="px-4 py-4 align-top">
                  <SeverityBadge severity={finding.severity} />
                </td>
                <td className="whitespace-nowrap px-4 py-4 align-top text-on-surface">
                  {finding.confidence}
                </td>
                <td className="px-4 py-4 align-top leading-relaxed text-on-surface-variant">
                  {finding.explanation}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile findings cards */}
      <ul
        id="findings-mobile-list"
        aria-label={findings.mobileLabel}
        className="divide-y divide-outline-subtle rounded-md border border-outline bg-surface md:hidden"
      >
        {record.findings.map((finding) => (
          <li key={finding.id} className="flex flex-col gap-2.5 p-4">
            <div className="flex items-start justify-between gap-3">
              <h3 className="break-words font-body text-body-sm font-medium text-on-surface">
                {finding.indicator}
              </h3>
              <SeverityBadge severity={finding.severity} />
            </div>
            <p className="font-body text-body-sm text-on-surface">
              <span className="font-label text-label-sm text-on-surface-variant">
                {findings.mobileLabels.confidence}:{' '}
              </span>
              {finding.confidence}
            </p>
            <div>
              <span className="font-label text-label-sm text-on-surface-variant">
                {findings.mobileLabels.evidence}
              </span>
              <p className="mt-1 break-words font-mono text-mono-sm leading-relaxed text-on-surface [overflow-wrap:anywhere]">
                {finding.evidence}
              </p>
            </div>
            <div>
              <span className="font-label text-label-sm text-on-surface-variant">
                {findings.mobileLabels.explanation}
              </span>
              <p className="mt-1 font-body text-body-sm leading-relaxed text-on-surface-variant">
                {finding.explanation}
              </p>
            </div>
          </li>
        ))}
      </ul>

      {/* Clear separation of the four evidence lanes */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="flex flex-col gap-1.5 rounded-md border border-outline bg-surface p-5">
          <h3 className="font-label text-label-md font-semibold text-on-surface">
            {findings.lanes.observed}
          </h3>
          <p className="break-words font-body text-body-sm leading-relaxed text-on-surface-variant [overflow-wrap:anywhere]">
            {record.lanes.observedFacts}
          </p>
        </div>
        <div className="flex flex-col gap-1.5 rounded-md border border-outline bg-surface p-5">
          <h3 className="font-label text-label-md font-semibold text-on-surface">
            {findings.lanes.analytical}
          </h3>
          <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
            {record.lanes.analytical}
          </p>
        </div>
        <div className="flex flex-col gap-1.5 rounded-md border border-outline bg-surface p-5">
          <h3 className="font-label text-label-md font-semibold text-on-surface">
            {findings.lanes.external}
          </h3>
          <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
            {record.lanes.external}
          </p>
        </div>
        <div className="flex flex-col gap-1.5 rounded-md border border-dashed border-outline bg-surface-elevated p-5">
          <h3 className="font-label text-label-md font-semibold text-on-surface">
            {findings.lanes.community}
          </h3>
          <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
            {record.lanes.community}
          </p>
        </div>
      </div>
    </section>
  );
}

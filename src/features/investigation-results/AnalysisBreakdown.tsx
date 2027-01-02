import { cn } from '@/lib/cn';
import {
  resultsCopy,
  type DemoIndicator,
  type DemoResultProfile,
  type ParsedResultState,
} from '@/data/demoResults';

export interface DetectedWarningIndicatorsProps {
  profile: DemoResultProfile;
}

const severityTone: Record<DemoIndicator['severity'], string> = {
  Elevated: 'border-warning/30 bg-warning-container text-on-warning-container',
  Moderate: 'border-outline bg-primary-container text-on-surface',
};

function SeverityBadge({ severity }: { severity: DemoIndicator['severity'] }) {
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
 * "Detected Warning Indicators" section from the Stitch reference. Desktop and tablet show the
 * approved four-column table; below `sm` the same synthetic rows render as stacked cards so the
 * evidence and explanation stay readable at 390px instead of clipping (the Stitch prototype's
 * mobile table overflows horizontally). Every row is labelled synthetic demonstration content.
 */
export function DetectedWarningIndicators({ profile }: DetectedWarningIndicatorsProps) {
  const { indicators } = resultsCopy;
  const rows = profile.indicators;
  const countLabel = `${indicators.countPrefix}${rows.length}${
    rows.length === 1 ? indicators.countOneSuffix : indicators.countSuffix
  }`;

  return (
    <section
      aria-label={indicators.heading}
      className="flex flex-col gap-3.5 border-t border-outline-subtle pt-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-title text-title-md font-semibold tracking-tight text-on-surface">
          {indicators.heading}
        </h2>
        <span
          id="indicators-count"
          className="font-body text-body-sm text-on-surface-variant"
        >
          {countLabel}
        </span>
      </div>

      {rows.length === 0 ? (
        <div
          id="indicators-empty"
          className="rounded-md border border-outline px-6 py-10 text-center"
        >
          <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
            {profile.indicatorsEmpty}
          </p>
        </div>
      ) : (
        <>
          {/* Tablet and desktop: Stitch indicator table */}
          <div
            id="indicators-table-wrap"
            className="hidden overflow-x-auto rounded-md border border-outline sm:block"
          >
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">{indicators.caption}</caption>
              <thead>
                <tr className="border-b border-outline bg-surface-elevated">
                  <th
                    scope="col"
                    className="whitespace-nowrap px-4 py-3.5 font-label text-label-sm text-on-surface-variant"
                  >
                    {indicators.columns.indicator}
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3.5 font-label text-label-sm text-on-surface-variant"
                  >
                    {indicators.columns.evidence}
                  </th>
                  <th
                    scope="col"
                    className="whitespace-nowrap px-4 py-3.5 font-label text-label-sm text-on-surface-variant"
                  >
                    {indicators.columns.severity}
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3.5 font-label text-label-sm text-on-surface-variant"
                  >
                    {indicators.columns.explanation}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-subtle bg-surface">
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors duration-150 hover:bg-surface-elevated/60"
                  >
                    <td className="whitespace-nowrap px-4 py-4 align-top font-body text-body-sm font-medium text-on-surface">
                      {row.name}
                    </td>
                    <td className="break-words px-4 py-4 align-top font-mono text-mono-sm leading-relaxed text-on-surface [overflow-wrap:anywhere]">
                      {row.evidence}
                    </td>
                    <td className="px-4 py-4 align-top">
                      <SeverityBadge severity={row.severity} />
                    </td>
                    <td className="px-4 py-4 align-top font-body text-body-sm leading-relaxed text-on-surface-variant">
                      {row.explanation}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile: stacked cards keep evidence readable at 390px */}
          <ul
            id="indicators-mobile-list"
            aria-label={`${indicators.heading} (synthetic demonstration)`}
            className="divide-y divide-outline-subtle rounded-md border border-outline bg-surface sm:hidden"
          >
            {rows.map((row) => (
              <li key={row.id} className="flex flex-col gap-2.5 p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="break-words font-body text-body-sm font-medium text-on-surface">
                    {row.name}
                  </h3>
                  <SeverityBadge severity={row.severity} />
                </div>
                <div>
                  <span className="font-label text-label-sm text-on-surface-variant">
                    {indicators.columns.evidence}
                  </span>
                  <p className="mt-1 break-words font-mono text-mono-sm leading-relaxed text-on-surface [overflow-wrap:anywhere]">
                    {row.evidence}
                  </p>
                </div>
                <div>
                  <span className="font-label text-label-sm text-on-surface-variant">
                    {indicators.columns.explanation}
                  </span>
                  <p className="mt-1 font-body text-body-sm leading-relaxed text-on-surface-variant">
                    {row.explanation}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export interface WhyThisAssessmentProps {
  result: ParsedResultState;
  profile: DemoResultProfile;
}

/**
 * "Why This Assessment?" section from Stitch. Its 2×2 grid mirrors the approved layout and uses
 * the four required evidence-lane headings so submitted facts, synthetic observations, external
 * intelligence, and unverified community claims are never blended together.
 */
export function WhyThisAssessment({ result, profile }: WhyThisAssessmentProps) {
  const { why } = resultsCopy;
  const indicatorCount = profile.indicators.length;
  const indicatorWord = indicatorCount === 1 ? 'indicator' : 'indicators';
  const attachmentCount = result.attachments.length;
  const attachmentNote =
    attachmentCount > 0
      ? ` ${attachmentCount} local attachment reference${attachmentCount === 1 ? '' : 's'} supplied (metadata only; not uploaded).`
      : '';

  const contextText = result.context?.trim();
  const contextPart = contextText
    ? `Context supplied: ${/[.!?]$/.test(contextText) ? contextText : `${contextText}.`}`
    : 'No additional context was supplied.';
  const observedFacts = `Submitted artifact type: ${profile.modeLabel}. The artifact is shown above exactly as entered. ${contextPart}${attachmentNote}`;
  const analytical = `Synthetic demonstration only: ${indicatorCount} illustrative ${indicatorWord} paired with the ${profile.risk} layout state. No automated or human analysis was performed.`;

  return (
    <section aria-label="Why this assessment" className="flex flex-col gap-3.5 lg:col-span-7">
      <h2 className="font-title text-title-md font-semibold tracking-tight text-on-surface">
        {why.heading}
      </h2>

      <div className="grid grid-cols-1 gap-6 rounded-md border border-outline bg-surface p-6 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <h3 className="font-label text-label-md font-semibold text-on-surface">
            {why.observedFacts}
          </h3>
          <p className="break-words font-body text-body-sm leading-relaxed text-on-surface-variant [overflow-wrap:anywhere]">
            {observedFacts}
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <h3 className="font-label text-label-md font-semibold text-on-surface">
            {why.analytical}
          </h3>
          <p className="text-balance font-body text-body-sm leading-relaxed text-on-surface-variant">
            {analytical}
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <h3 className="font-label text-label-md font-semibold text-on-surface">
            {why.external}
          </h3>
          <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
            {why.externalBody}
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <h3 className="font-label text-label-md font-semibold text-on-surface">
            {why.community}
          </h3>
          <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
            {why.communityBody}
          </p>
        </div>
      </div>
    </section>
  );
}

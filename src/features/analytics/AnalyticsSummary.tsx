/**
 * Analytical summary cards: investigation status distribution and community report review
 * outcomes. All values derive from the filtered synthetic dataset and are labelled as
 * demonstration data.
 */

import { Card } from '@/components/ui';
import { computeStatusDistribution } from '@/lib/analyticsCalculations';
import type { AnalyticsRecord } from '@/data/demoAnalytics';

interface StatCardProps {
  label: string;
  value: number;
  description: string;
}

function StatCard({ label, value, description }: StatCardProps) {
  return (
    <Card variant="default" padding="sm" className="border border-outline rounded bg-surface flex flex-col gap-0.5">
      <span className="font-label text-label-sm text-on-surface-variant">{label}</span>
      <span className="font-title text-title-md font-semibold text-on-surface tabular-nums">{value}</span>
      <span className="font-body text-body-sm text-on-surface-variant">{description}</span>
    </Card>
  );
}

interface AnalyticsSummaryProps {
  records: AnalyticsRecord[];
}

export function AnalyticsSummary({ records }: AnalyticsSummaryProps) {
  const statusDistribution = computeStatusDistribution(records);
  const communityRecords = records.filter((r) => r.lane === 'unverified-community-claim');

  const byStatus = new Map<string, number>();
  for (const record of communityRecords) {
    byStatus.set(record.status, (byStatus.get(record.status) ?? 0) + 1);
  }

  return (
    <section aria-label="Analytical summary" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Investigation status distribution */}
      <Card variant="default" padding="none" className="border border-outline rounded-md bg-surface flex flex-col">
        <div className="p-4 border-b border-outline-subtle">
          <h2 className="font-title text-title-md font-semibold text-on-surface">Investigation Status</h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Review state of workspace investigations in the selected window.
          </p>
        </div>
        <div className="divide-y divide-outline-subtle">
          {statusDistribution.map((entry) => (
            <div key={entry.label} className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: 'rgb(var(--color-primary))' }} />
                <span className="font-body text-body-sm text-on-surface font-medium">{entry.label}</span>
              </div>
              <div className="flex items-center gap-3 font-body text-body-sm tabular-nums">
                <span className="text-on-surface font-medium" id={`status-value-${entry.label.toLowerCase().replace(/\s+/g, '-')}`}>
                  {entry.value}
                </span>
                <span className="text-on-surface-variant w-10 text-right" id={`status-percent-${entry.label.toLowerCase().replace(/\s+/g, '-')}`}>
                  {entry.percent}%
                </span>
              </div>
            </div>
          ))}
          {statusDistribution.length === 0 && (
            <div className="p-4 text-on-surface-variant text-body-sm">
              No investigations in the selected window.
            </div>
          )}
        </div>
      </Card>

      {/* Community report review outcomes */}
      <Card variant="default" padding="none" className="border border-outline rounded-md bg-surface flex flex-col">
        <div className="p-4 border-b border-outline-subtle">
          <h2 className="font-title text-title-md font-semibold text-on-surface">Community Report Outcomes</h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Review outcomes for anonymized community submissions — not confirmed fraud counts.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 p-4">
          {[...byStatus.entries()].map(([status, value]) => (
            <StatCard key={status} label={status} value={value} description="Demo" />
          ))}
          {byStatus.size === 0 && (
            <StatCard label="No community reports" value={0} description="Demo" />
          )}
        </div>
      </Card>
    </section>
  );
}

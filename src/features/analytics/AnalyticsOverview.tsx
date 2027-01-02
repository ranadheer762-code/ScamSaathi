/**
 * Key analytics metrics: four statistic cards. Every number derives from the filtered
 * synthetic dataset and is labelled as demonstration data.
 */

import { Card } from '@/components/ui';
import { computeKeyMetrics } from '@/lib/analyticsCalculations';
import type { AnalyticsRecord } from '@/data/demoAnalytics';

const METRICS = [
  {
    label: 'Total Investigations',
    valueKey: 'totalInvestigations',
    description: 'All submitted checks in selected window',
  },
  {
    label: 'High-Risk Assessments',
    valueKey: 'highRiskAssessments',
    description: 'Elevated risk score; not confirmed fraud',
  },
  {
    label: 'Community Reports',
    valueKey: 'communityReports',
    description: 'Anonymized user submissions',
  },
  {
    label: 'Threat Indicators Reviewed',
    valueKey: 'threatIndicatorsReviewed',
    description: 'Domains, URLs & hashes checked',
  },
] as const;

export function AnalyticsOverview({ records }: { records: AnalyticsRecord[] }) {
  const metrics = computeKeyMetrics(records);

  return (
    <section aria-label="Key analytics metrics">
      <Card variant="default" padding="none" className="bg-surface-card shadow-sm border border-outline rounded-md divide-y sm:divide-y-0 sm:divide-x divide-outline bg-surface">
        <div className="grid grid-cols-2 lg:grid-cols-4">
          {METRICS.map((metric) => (
            <div
              key={metric.valueKey}
              className="p-4 sm:p-5 flex flex-col gap-1.5 min-w-0"
              aria-label={metric.label}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-label text-label-sm text-on-surface-variant">
                  {metric.label}
                </span>
                <span className="px-2 py-0.5 rounded-sm font-label text-label-sm bg-primary-container text-on-surface-variant border border-outline">
                  Demo
                </span>
              </div>
              <span className="font-display text-display-sm text-on-surface tabular-nums" id={`metric-${metric.valueKey}`}>
                {metrics[metric.valueKey]}
              </span>
              <span className="font-body text-body-sm text-on-surface tabular-nums">
                Prior period
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">
                {metric.description}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </section>
  );
}

/**
 * Risk classification distribution chart.
 *
 * Renders a monochrome pie chart of the four approved risk classifications plus a legend
 * listing counts and percentages. All values derive from the filtered synthetic dataset.
 */

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';
import { computeRiskDistribution } from '@/lib/analyticsCalculations';
import type { AnalyticsRecord } from '@/data/demoAnalytics';

interface RiskDistributionChartProps {
  records: AnalyticsRecord[];
}

const COLORS = ['rgb(var(--color-critical))', 'rgb(var(--color-warning))', 'rgb(var(--color-outline-strong))', 'rgb(var(--color-success))'];

export function RiskDistributionChart({ records }: RiskDistributionChartProps) {
  const distribution = computeRiskDistribution(records);
  const total = distribution.reduce((sum, entry) => sum + entry.value, 0);

  return (
    <section aria-label="Risk classification distribution" className="border border-outline rounded-md bg-surface p-6 flex flex-col gap-5">
      <div className="flex flex-col gap-0.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-title text-title-md font-semibold text-on-surface">
            Risk Distribution
          </h2>
          <span className="px-2 py-0.5 rounded-sm font-label text-label-sm bg-primary-container text-on-surface-variant border border-outline">
            {total} Assessments (Demo)
          </span>
        </div>
        <p className="font-body text-body-sm text-on-surface-variant">
          Assessment classifications reflect analytical evidence levels, not confirmed fraud
          statistics.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="w-full min-h-[200px]">
          {total === 0 ? (
            <div className="h-48 flex items-center justify-center text-on-surface-variant text-body-sm">
              No assessments in the selected window.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={distribution}
                  dataKey="value"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={90}
                  fill="#888888"
                  startAngle={0}
                  endAngle={360}
                  labelLine={false}
                  label={(payload: any) => {
                    const value = Number(payload.value);
                    const p = total === 0 ? 0 : (value / total) * 100;
                    return `${Math.round(p)}%`;
                  }}
                >
                  {distribution.map((entry, index) => (
                    <Cell key={entry.label} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ border: '1px solid rgb(var(--color-outline-subtle))', background: 'rgb(var(--color-surface))' }}
                  labelStyle={{ fontWeight: 600, fontSize: 12 }}
                  itemStyle={{ borderBottom: '1px solid rgb(var(--color-outline-subtle))' }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="flex flex-col divide-y divide-outline-subtle">
          {distribution.map((entry) => (
            <div
              key={entry.label}
              className="py-2.5 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: COLORS[distribution.indexOf(entry) % COLORS.length] }}
                />
                <span className="font-body text-body-sm text-on-surface font-medium">
                  {entry.label}
                </span>
              </div>
              <div className="flex items-center gap-3 font-body text-body-sm tabular-nums">
                <span className="text-on-surface font-medium" id={`risk-value-${entry.label.toLowerCase().replace(/\s+/g, '-')}`}>
                  {entry.value}
                </span>
                <span className="text-on-surface-variant w-12 text-right" id={`risk-percent-${entry.label.toLowerCase().replace(/\s+/g, '-')}`}>
                  {entry.percent}%
                </span>
              </div>
            </div>
          ))}
          <div className="pt-2 border-t border-outline-subtle flex items-center justify-between gap-3">
            <span className="font-body text-body-sm text-on-surface font-medium">Total</span>
            <div className="flex items-center gap-3 font-body text-body-sm tabular-nums">
              <span className="text-on-surface font-medium">{total}</span>
              <span className="text-on-surface-variant w-12 text-right">100%</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

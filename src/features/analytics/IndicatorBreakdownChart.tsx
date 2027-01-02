/**
 * Indicator type breakdown chart.
 *
 * Renders a monochrome bar chart of investigation input types (URL, Phone / SMS, Email /
 * Message, Payment / QR). All values derive from the filtered synthetic dataset.
 */

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { computeTypeDistribution } from '@/lib/analyticsCalculations';
import type { AnalyticsRecord } from '@/data/demoAnalytics';

interface IndicatorBreakdownChartProps {
  records: AnalyticsRecord[];
}

export function IndicatorBreakdownChart({ records }: IndicatorBreakdownChartProps) {
  const distribution = computeTypeDistribution(records);
  const total = distribution.reduce((sum, entry) => sum + entry.value, 0);

  return (
    <section aria-label="Indicator type breakdown" className="border border-outline rounded-md bg-surface p-6 flex flex-col gap-5">
      <div className="flex flex-col gap-0.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-title text-title-md font-semibold text-on-surface">
            Indicator Type Breakdown
          </h2>
          <span className="px-2 py-0.5 rounded-sm font-label text-label-sm bg-primary-container text-on-surface-variant border border-outline">
            {total} Reviewed (Demo)
          </span>
        </div>
        <p className="font-body text-body-sm text-on-surface-variant">
          Counts of investigation input types across the selected window.
        </p>
      </div>

      <div className="w-full min-h-[200px]">
        {total === 0 ? (
          <div className="h-48 flex items-center justify-center text-on-surface-variant text-body-sm">
            No indicators reviewed in the selected window.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={distribution} margin={{ top: 20, right: 30, bottom: 20, left: 90 }} barCategoryGap="16px">
              <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--color-outline-subtle))" vertical={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: 'rgb(var(--color-on-surface-variant))' }} axisLine={false} tickFormatter={(v) => String(Math.round(v as number))} />
              <YAxis type="category" dataKey="label" tick={{ fontSize: 12, fill: 'rgb(var(--color-primary))', fontWeight: 600 }} axisLine={false} tickMargin={10} allowDecimals={false} />
              <Tooltip contentStyle={{ border: '1px solid rgb(var(--color-outline-subtle))', background: 'rgb(var(--color-surface))' }} labelStyle={{ fontWeight: 600, fontSize: 12 }} itemStyle={{ borderBottom: '1px solid rgb(var(--color-outline-subtle))' }} />
              <Bar dataKey="value" fill="rgb(var(--color-primary))" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="flex flex-col divide-y divide-outline-subtle">
        {distribution.map((entry) => (
          <div key={entry.label} className="py-2 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: 'rgb(var(--color-primary))' }} />
              <span className="font-body text-body-sm text-on-surface font-medium">{entry.label}</span>
            </div>
            <div className="flex items-center gap-3 font-body text-body-sm tabular-nums">
              <span className="text-on-surface font-medium" id={`ind-value-${entry.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>
                {entry.value}
              </span>
              <span className="text-on-surface-variant w-10 text-right" id={`ind-percent-${entry.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>
                {entry.percent}%
              </span>
            </div>
          </div>
        ))}
        <div className="pt-1 border-t border-outline-subtle flex items-center justify-between gap-3">
          <span className="font-body text-body-sm text-on-surface font-medium">Total indicators</span>
          <div className="flex items-center gap-3 font-body text-body-sm tabular-nums">
            <span className="text-on-surface font-medium">{total}</span>
            <span className="text-on-surface-variant w-10 text-right">100%</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Investigation activity time-series line chart.
 *
 * Renders Total / Completed / Failed investigation counts over the filtered window using
 * Recharts. All values derive from the filtered synthetic dataset.
 */

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { computeTimeSeries } from '@/lib/analyticsCalculations';
import type { AnalyticsRecord } from '@/data/demoAnalytics';

const SERIES: ReadonlyArray<{
  key: 'total' | 'completed' | 'failed';
  label: string;
  stroke: string;
  strokeDasharray?: string;
}> = [
  { key: 'total', label: 'Total', stroke: 'rgb(var(--color-primary))' },
  { key: 'completed', label: 'Completed', stroke: 'rgb(var(--color-on-surface-variant))', strokeDasharray: '5 3' },
  { key: 'failed', label: 'Failed', stroke: 'rgb(var(--color-critical))', strokeDasharray: '2 3' },
];

interface InvestigationTrendChartProps {
  records: AnalyticsRecord[];
}

export function InvestigationTrendChart({ records }: InvestigationTrendChartProps) {
  const series = computeTimeSeries(records);
  const total = series.reduce((sum, p) => sum + p.total, 0);

  const seriesLabel = (s: { key: 'total' | 'completed' | 'failed' }) =>
    series.reduce((m, p) => m + p[s.key], 0);

  return (
    <section aria-label="Investigation activity over time" className="border border-outline rounded-md bg-surface p-6 flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <h2 className="font-title text-title-md font-semibold text-on-surface">
              Investigation Activity
            </h2>
            <span className="px-2 py-0.5 rounded-sm font-label text-label-sm bg-primary-container text-on-surface-variant border border-outline">
              Demo
            </span>
          </div>
          <p className="font-body text-body-sm text-on-surface-variant">
            Total, completed, and failed investigation runs across the selected interval.
          </p>
        </div>

        <div className="flex items-center gap-4 font-body text-body-sm text-on-surface-variant flex-wrap">
          {SERIES.map((s) => (
            <span
              key={s.key}
              className="inline-flex items-center gap-1.5"
              aria-label={`${s.label}: ${seriesLabel(s)}`}
            >
              <span
                className="w-4 h-0.5 bg-primary inline-block"
                style={{
                  borderTop: s.strokeDasharray ? '2px dashed' : '2px solid',
                  borderColor: s.stroke,
                }}
              />
              {s.label}
            </span>
          ))}
        </div>
      </div>

      <div className="w-full min-h-[230px] overflow-x-auto">
        {series.length === 0 ? (
          <div className="h-24 flex items-center justify-center text-on-surface-variant text-body-sm">
            No activity in the selected window.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={230}>
            <LineChart
              data={series}
              margin={{ top: 20, right: 30, bottom: 40, left: 40 }}
              barCategoryGap="4px"
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--color-outline-subtle))" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: 'rgb(var(--color-on-surface-variant))' }}
                axisLine={false}
                tickMargin={8}
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'rgb(var(--color-on-surface-variant))' }}
                axisLine={false}
                tickFormatter={(value) => String(Math.round(value as number))}
              />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                contentStyle={{ border: '1px solid rgb(var(--color-outline-subtle))', background: 'rgb(var(--color-surface))' }}
                itemStyle={{ borderBottom: '1px solid rgb(var(--color-outline-subtle))' }}
                labelStyle={{ fontWeight: 600, fontSize: 12 }}
              />
              {SERIES.map((s) => (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  stroke={s.stroke}
                  strokeWidth={s.key === 'total' ? 2 : 1.75}
                  dot={false}
                  activeDot={{ r: 3, stroke: 'rgb(var(--color-surface))', strokeWidth: 1 }}
                  strokeDasharray={s.strokeDasharray}
                />
              ))}
              <ReferenceLine
                y={total / series.length}
                stroke="rgb(var(--color-outline-subtle))"
                strokeDasharray="3 3"
                label={{
                  value: 'Average',
                  position: 'insideLeft',
                  offset: 6,
                  fill: 'rgb(var(--color-on-surface-variant))',
                  fontSize: 11,
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}

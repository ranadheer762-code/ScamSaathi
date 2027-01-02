import { scamAlertsCopy, type ScamAlertStats } from '@/data/demoScamAlerts';

export interface ScamAlertOverviewProps {
  stats: ScamAlertStats;
}

/**
 * Four-cell alert overview row from Stitch. Values are computed from the live synthetic state
 * (total, unread, high priority, and alerts marked Updated); captions are honest about the
 * fixture nature of each number.
 */
export function ScamAlertOverview({ stats }: ScamAlertOverviewProps) {
  const { overview } = scamAlertsCopy;
  const cells = [
    { id: 'total', value: stats.total, ...overview.total, border: '' },
    { id: 'unread', value: stats.unread, ...overview.unread, border: 'border-l border-outline' },
    {
      id: 'high-priority',
      value: stats.highPriority,
      ...overview.high,
      border: 'border-t border-outline lg:border-l lg:border-t-0',
    },
    {
      id: 'updated',
      value: stats.updated,
      ...overview.updated,
      border: 'border-l border-t border-outline lg:border-t-0',
    },
  ];

  return (
    <section aria-label={overview.ariaLabel}>
      <div className="bg-surface-card shadow-sm grid grid-cols-2 overflow-hidden rounded-md border border-outline bg-surface lg:grid-cols-4">
        {cells.map((cell) => (
          <div
            key={cell.id}
            id={`alert-metric-${cell.id}`}
            data-alert-stat={cell.id}
            className={`flex min-w-0 flex-col gap-1 p-5 ${cell.border}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-label-sm text-on-surface-variant">
                {cell.title}
              </span>
              <span className="font-label text-label-sm text-on-surface-variant">
                {cell.tag}
              </span>
            </div>
            <span
              data-alert-stat-value
              className="font-display text-display-sm tabular-nums text-on-surface"
            >
              {cell.value}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">
              {cell.caption}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

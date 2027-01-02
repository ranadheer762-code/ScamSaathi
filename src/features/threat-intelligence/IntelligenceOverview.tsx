import { threatIntelCopy, type IntelligenceStats } from '@/data/demoThreatIntelligence';

export interface IntelligenceOverviewProps {
  stats: IntelligenceStats;
}

/**
 * Compact four-cell intelligence summary row from Stitch. Values are computed from the
 * synthetic dataset (not hardcoded) and captions avoid claiming real review or verification.
 */
export function IntelligenceOverview({ stats }: IntelligenceOverviewProps) {
  const { overview } = threatIntelCopy;
  const cells = [
    { id: 'total', value: stats.total, ...overview.cells.total, border: '' },
    {
      id: 'active',
      value: stats.active,
      ...overview.cells.active,
      border: 'border-l border-outline',
    },
    {
      id: 'recent',
      value: stats.recentlyUpdated,
      ...overview.cells.recent,
      border: 'border-t border-outline lg:border-l lg:border-t-0',
    },
    {
      id: 'pending',
      value: stats.pendingVerification,
      ...overview.cells.pending,
      border: 'border-l border-t border-outline lg:border-t-0',
    },
  ];

  return (
    <section aria-label={overview.ariaLabel}>
      <div className="bg-surface-card shadow-sm grid grid-cols-2 overflow-hidden rounded-md border border-outline bg-surface lg:grid-cols-4">
        {cells.map((cell) => (
          <div
            key={cell.id}
            id={`stat-${cell.id}`}
            data-stat={cell.id}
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
              data-stat-value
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

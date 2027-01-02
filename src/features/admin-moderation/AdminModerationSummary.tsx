import { adminModerationCopy, type ModerationQueueStats } from '@/data/demoAdminModeration';

export interface AdminModerationSummaryProps {
  stats: ModerationQueueStats;
}

/**
 * Four-cell moderation queue summary from Stitch. Counts are computed from the synthetic
 * fixture statuses (Unverified is shown as Pending in the queue vocabulary); nothing is a real
 * triage or verification metric.
 */
export function AdminModerationSummary({ stats }: AdminModerationSummaryProps) {
  const { summary } = adminModerationCopy;
  const cells = [
    {
      id: 'pending',
      value: stats.pending,
      ...summary.pending,
      border: '',
    },
    {
      id: 'under-review',
      value: stats.underReview,
      ...summary.underReview,
      border: 'border-l border-outline',
    },
    {
      id: 'corroborated',
      value: stats.corroborated,
      ...summary.corroborated,
      border: 'border-t border-outline lg:border-l lg:border-t-0',
    },
    {
      id: 'rejected',
      value: stats.rejected,
      ...summary.rejected,
      border: 'border-l border-t border-outline lg:border-t-0',
    },
  ];

  return (
    <section aria-label={summary.ariaLabel}>
      <div className="bg-surface-card shadow-sm grid grid-cols-2 overflow-hidden rounded-md border border-outline bg-surface lg:grid-cols-4">
        {cells.map((cell) => (
          <div
            key={cell.id}
            id={`moderation-stat-${cell.id}`}
            data-moderation-stat={cell.id}
            className={`flex min-w-0 flex-col gap-1 p-4 sm:p-5 ${cell.border}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="font-label text-label-sm text-on-surface-variant">
                <span className="sm:hidden">{cell.mobileTitle}</span>
                <span className="hidden sm:inline">{cell.title}</span>
              </span>
              <span className="font-label text-label-sm text-on-surface-variant">
                {cell.tag}
              </span>
            </div>
            <span
              data-moderation-stat-value
              className="font-display text-display-sm font-semibold tabular-nums text-on-surface"
            >
              {cell.value}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">
              <span className="sm:hidden">{cell.mobileCaption}</span>
              <span className="hidden sm:inline">{cell.caption}</span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

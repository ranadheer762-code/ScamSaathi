import {
  communityReportsCopy,
  type CommunityReportStats,
} from '@/data/demoCommunityReports';

export interface CommunityReportOverviewProps {
  stats: CommunityReportStats;
}

/**
 * Four-cell community overview row from Stitch. Values are computed from the synthetic dataset;
 * the reviewed caption reports the fixture's Corroborated/Rejected counts honestly.
 */
export function CommunityReportOverview({ stats }: CommunityReportOverviewProps) {
  const { overview } = communityReportsCopy;
  const cells = [
    { id: 'total', value: stats.total, ...overview.total, border: '' },
    {
      id: 'awaiting-review',
      value: stats.awaitingReview,
      ...overview.awaiting,
      border: 'border-l border-outline',
    },
    {
      id: 'under-verification',
      value: stats.underVerification,
      ...overview.verification,
      border: 'border-t border-outline lg:border-l lg:border-t-0',
    },
    {
      id: 'reviewed',
      value: stats.reviewed,
      ...overview.reviewed,
      caption: `${stats.corroborated} Corroborated · ${stats.rejected} Rejected`,
      border: 'border-l border-t border-outline lg:border-t-0',
    },
  ];

  return (
    <section aria-label={overview.ariaLabel}>
      <div className="bg-surface-card shadow-sm grid grid-cols-2 overflow-hidden rounded-md border border-outline bg-surface lg:grid-cols-4">
        {cells.map((cell) => (
          <div
            key={cell.id}
            id={`metric-${cell.id}`}
            data-report-stat={cell.id}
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
              data-report-stat-value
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

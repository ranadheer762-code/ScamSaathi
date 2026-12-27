import { communityReportsCopy, communityPatternClusters } from '@/data/demoCommunityReports';
import { ReportStatusBadge } from '@/features/community-reports/CommunityReportStatusBadge';

export interface CommunityReportPatternsProps {
  onViewCluster: (category: string) => void;
}

/**
 * "Emerging Community Patterns" section from Stitch (four demonstration pattern clusters).
 * "View Cluster" applies the cluster's category filter to the report list; counts are labelled
 * "(Demo)" and the section subtitle states that report volume alone does not prove fraud.
 */
export function CommunityReportPatterns({ onViewCluster }: CommunityReportPatternsProps) {
  const { patterns } = communityReportsCopy;

  return (
    <section
      aria-label={patterns.ariaLabel}
      className="flex flex-col gap-4 border-t border-outline-subtle pt-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-title text-title-md font-semibold tracking-tight text-on-surface">
            {patterns.heading}
          </h2>
          <p className="mt-0.5 font-body text-body-sm text-on-surface-variant">
            {patterns.subtitle}
          </p>
        </div>
        <span className="font-label text-label-sm text-on-surface-variant">
          {patterns.badge}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {communityPatternClusters.map((cluster) => (
          <div
            key={cluster.id}
            id={`cluster-${cluster.id}`}
            data-cluster={cluster.id}
            className="flex flex-col justify-between gap-4 rounded-md border border-outline bg-surface p-5"
          >
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-mono-sm font-medium text-on-surface">
                  {cluster.id}
                </span>
                <ReportStatusBadge status={cluster.status} />
              </div>
              <h3 className="font-body text-body-md font-medium text-on-surface">
                {cluster.title}
              </h3>
              <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
                {cluster.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-subtle pt-3">
              <div className="font-body text-body-sm tabular-nums text-on-surface-variant">
                <strong className="font-medium text-on-surface">{cluster.submissionCount}</strong>
                {patterns.submissionsSuffix}
                {cluster.dateRange}
              </div>
              <button
                type="button"
                data-cluster-filter={cluster.category}
                aria-label={`${patterns.viewAriaPrefix}${cluster.category}`}
                onClick={() => onViewCluster(cluster.category)}
                className="inline-flex h-8 items-center justify-center whitespace-nowrap rounded border border-primary bg-surface px-3 font-label text-label-sm font-semibold text-on-surface transition-colors duration-state-change hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary max-sm:min-h-11"
              >
                {patterns.viewLabel}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

import { cn } from '@/lib/cn';
import { Link } from 'react-router-dom';
import { Badge, type BadgeVariant } from '@/components/ui';
import {
  communityClaimOverview,
  verifiedIntelligenceOverview,
  type AlertSummaryEntry,
} from '@/data/demoOverview';

const laneBadgeVariant: Record<
  AlertSummaryEntry['lane'],
  { badge: BadgeVariant; label: string }
> = {
  'external-verified-intelligence': { badge: 'verified-intel', label: 'Verified Intel' },
  'unverified-community-claim': { badge: 'community-report', label: 'Community Report' },
};

interface AlertSummaryCardProps {
  entry: AlertSummaryEntry;
}

const verifiedCardClass =
  'bg-surface-card shadow-sm flex flex-col justify-between gap-gutter-md rounded-lg border border-outline bg-surface-card text-on-surface transition-all duration-state-change hover:border-primary hover:shadow-sm';

const unverifiedCardClass =
  'flex flex-col justify-between gap-gutter-md rounded-lg border border-outline bg-surface-card text-on-surface-card transition-all duration-state-change hover:border-primary/30';

function AlertSummaryCard({ entry }: AlertSummaryCardProps) {
  const badge = laneBadgeVariant[entry.lane];
  const isVerified = entry.lane === 'external-verified-intelligence';

  return (
    <article className={cn(isVerified ? verifiedCardClass : unverifiedCardClass)}>
      <div className="flex flex-col gap-gutter-sm">
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <Badge variant={badge.badge} size="sm">
              {badge.label}
            </Badge>
            <span className="font-mono text-mono-sm text-on-surface-variant">{entry.id}</span>
          </div>
          <span className="whitespace-nowrap font-body text-body-sm tabular-nums text-on-surface-variant">
            {entry.timeLabel}
          </span>
        </header>

        <div className="flex flex-col gap-gutter-xs">
          <h3 className="font-title text-title-md text-on-surface-card">{entry.title}</h3>
          <p className="font-body text-body-sm text-on-surface-variant">{entry.description}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-gutter-sm border-t border-outline-subtle pt-gutter-sm">
        <span className="font-label text-label-md text-on-surface-variant">
          {entry.statusLabel}
        </span>
        <Link
          to={entry.actionTo}
          className="whitespace-nowrap rounded-sm font-label text-label-lg text-on-surface hover:underline transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary max-sm:inline-flex max-sm:min-h-11 max-sm:items-center"
        >
          {entry.actionLabel}
        </Link>
      </div>
    </article>
  );
}

export function ScamAlertsOverview() {
  return (
    <section aria-labelledby="intelligence-feed-heading" className="flex flex-col gap-gutter-md">
      <div className="flex flex-col justify-between gap-gutter-sm sm:flex-row sm:items-end">
        <div className="flex min-w-0 flex-col gap-gutter-xs">
          <h2
            id="intelligence-feed-heading"
            className="font-headline text-headline-md text-on-surface"
          >
            Threat Intelligence
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Verified advisories kept strictly separate from unverified community reports.
          </p>
        </div>
        <span className="font-body text-body-sm text-on-surface-variant">Demonstration entries</span>
      </div>

      <div className="grid grid-cols-1 gap-gutter-xl md:grid-cols-2">
        {verifiedIntelligenceOverview.map((entry) => (
          <AlertSummaryCard key={entry.id} entry={entry} />
        ))}
        {communityClaimOverview.map((entry) => (
          <AlertSummaryCard key={entry.id} entry={entry} />
        ))}
      </div>
    </section>
  );
}

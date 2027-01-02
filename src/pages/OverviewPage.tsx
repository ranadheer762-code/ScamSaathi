import { Layers } from 'lucide-react';
import { PageHeader } from '@/components/ui';
import { OVERVIEW_DEMO_NOTICE } from '@/data/demoOverview';
import { usePageTitle } from '@/hooks/usePageTitle';
import { QuickActions } from '@/features/overview/QuickActions';
import { RecentInvestigations } from '@/features/overview/RecentInvestigations';
import { RecentActivity } from '@/features/overview/RecentActivity';
import { ScamAlertsOverview } from '@/features/overview/ScamAlertsOverview';

const chipClass =
  'inline-flex items-center gap-gutter-xs whitespace-nowrap rounded-sm border border-outline px-gutter-md py-gutter-xs font-label text-label-md';

/**
 * Overview dashboard for authenticated users, built against the approved Stitch Overview
 * reference (desktop, tablet, mobile). Every case, activity entry, and alert on this screen is
 * synthetic demonstration data served from `src/data/demoOverview.ts`.
 *
 * The Stitch reference stacks Recent Investigations above Recent Notifications until the
 * `xl` breakpoint. The reference's 768px layout places the five-column table in a ~450px
 * column and clips it; keeping the split from `xl` keeps the table readable at tablet sizes.
 */
export default function OverviewPage() {
  usePageTitle('Overview');

  return (
    <>
      <PageHeader
        title="Overview"
        description="Investigate suspicious messages, review verified advisories, and inspect community-reported patterns."
        actions={
          <>
            <span className={`${chipClass} bg-surface-elevated text-on-surface`}>
              <Layers className="h-3.5 w-3.5 text-on-surface-variant" aria-hidden="true" />
              Personal Workspace
            </span>
            <span
              className={`${chipClass} min-w-0 bg-primary-container text-on-primary-container`}
              title="All cases, activity, and alerts on this screen are synthetic demonstration data."
            >
              <span className="truncate">{OVERVIEW_DEMO_NOTICE}</span>
              <span className="sr-only">
                {' '}
                — all cases, activity, and alerts on this screen are synthetic demonstration data.
              </span>
            </span>
          </>
        }
      />

      <div className="theme-inverse rounded-lg bg-surface p-1 shadow-lg sm:p-3">
        <QuickActions />
      </div>

      <div className="grid grid-cols-1 gap-gutter-xl xl:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)] xl:items-start xl:gap-8">
        <RecentInvestigations />
        <RecentActivity />
      </div>

      <ScamAlertsOverview />
    </>
  );
}

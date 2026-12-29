import { Link } from 'react-router-dom';
import { demoRecentActivity, overviewRoutes } from '@/data/demoOverview';

/**
 * Recent Activity section, titled "Recent Notifications" in the approved Stitch Overview
 * reference. Every entry comes from the synthetic activity fixture; unread state is conveyed
 * by both the dot and visually hidden text so it does not rely on color alone.
 */
export function RecentActivity() {
  return (
    <section
      aria-labelledby="recent-notifications-heading"
      className="flex min-w-0 flex-col gap-gutter-md rounded-lg border border-outline bg-surface-card p-4 sm:p-5"
    >
      <div className="flex items-end justify-between gap-gutter-md">
        <div className="flex min-w-0 flex-col gap-gutter-xs">
          <h2
            id="recent-notifications-heading"
            className="font-headline text-headline-md text-on-surface"
          >
            Recent Notifications
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Latest application activity updates (demo).
          </p>
        </div>
        <Link
          to={overviewRoutes.notifications}
          className="shrink-0 whitespace-nowrap rounded-sm font-label text-label-lg text-on-surface hover:underline transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary max-sm:inline-flex max-sm:min-h-11 max-sm:items-center"
        >
          View all
        </Link>
      </div>

      <ul className="divide-y divide-outline-subtle border-t border-edge">
        {demoRecentActivity.map((item) => (
          <li
            key={item.id}
            className="flex items-start justify-between gap-gutter-md py-gutter-md transition-colors duration-state-change hover:bg-surface-elevated"
          >
            <div className="flex min-w-0 items-start gap-gutter-sm">
              <span
                aria-hidden="true"
                className={
                  item.unread
                    ? 'mt-1 h-2 w-2 shrink-0 rounded-full bg-primary'
                    : 'mt-1 h-2 w-2 shrink-0 rounded-full border border-outline-strong'
                }
              />
              <div className="flex min-w-0 flex-col gap-0.5">
                <span
                  className={
                    item.unread
                      ? 'font-label text-label-md text-on-surface'
                      : 'font-label text-label-md text-on-surface-variant'
                  }
                >
                  <span className="sr-only">{item.unread ? 'Unread: ' : 'Read: '}</span>
                  {item.title}
                  {item.reference ? (
                    <>
                      {' · '}
                      <span className="font-mono text-mono-sm">{item.reference}</span>
                    </>
                  ) : null}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant">
                  {item.description}
                </span>
              </div>
            </div>
            <span className="shrink-0 font-body text-body-sm tabular-nums text-on-surface-variant">
              {item.timeLabel}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

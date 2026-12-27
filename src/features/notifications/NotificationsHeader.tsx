import { Button } from '@/components/ui';
import { notificationsCopy } from '@/data/demoNotifications';

const { demoBadge, feed } = notificationsCopy;

/**
 * Page header for Notifications: title, description, Demonstration Data chip,
 * and Mark all as read button.
 */
export function NotificationsHeader({ onMarkAllRead }: { onMarkAllRead: () => void }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md pb-gutter-lg border-b border-outline-subtle">
      <div className="flex flex-col gap-gutter-xs">
        <h1 className="font-display text-display-sm text-on-surface text-balance">
          {notificationsCopy.title}
        </h1>
        <p className="font-body text-body-md text-on-surface-variant text-pretty">
          {notificationsCopy.description}
        </p>
      </div>
      <div className="flex items-center flex-wrap gap-gutter-sm shrink-0">
        <span className="inline-flex items-center min-w-0 px-gutter-sm py-gutter-xs bg-primary-container text-on-primary-container border border-outline rounded-sm font-label text-label-md whitespace-nowrap">
          <span className="truncate">{demoBadge}</span>
        </span>
        <Button
          type="button"
          id="mark-all-read-btn"
          variant="secondary"
          size="md"
          className="mark-all-read-btn inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-1.5 bg-surface text-on-surface border border-primary rounded font-label text-label-lg hover:bg-surface-elevated active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors,transform duration-state-change whitespace-nowrap"
          onClick={onMarkAllRead}
        >
          <span className="w-4 h-4" aria-hidden="true" />
          <span>{feed.markAllReadLabel}</span>
        </Button>
      </div>
    </div>
  );
}

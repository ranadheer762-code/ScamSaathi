import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useToast } from '@/components/ui';
import { usePageTitle } from '@/hooks/usePageTitle';
import {
  createInitialNotificationItems,
  notificationsCopy,
  notificationRecords,
  type NotificationCategoryFilter,
  type NotificationItem,
  type NotificationStatusFilter,
} from '@/data/demoNotifications';
import {
  NotificationFilters,
  type NotificationFilters as NotificationFiltersState,
} from '@/features/notifications/NotificationFilters';
import { NotificationsHeader } from '@/features/notifications/NotificationsHeader';
import { NotificationList } from '@/features/notifications/NotificationList';
import { NotificationEmptyState } from '@/features/notifications/NotificationEmptyState';

const { filters: filterCopy, toasts } = notificationsCopy;

function readFilters(searchParams: URLSearchParams): NotificationFiltersState {
  return {
    q: searchParams.get('q') || null,
    status: (searchParams.get('status') as NotificationStatusFilter) || 'all',
    category: (searchParams.get('category') as NotificationCategoryFilter) || 'all',
  };
}

/**
 * Notifications page (Phase 13), built against the approved Stitch reference
 * (desktop, tablet, mobile).
 *
 * Every notification is a labelled synthetic demonstration fixture. Read state and filters
 * are local to this preview (no network requests, no storage, no real notification service).
 * Filters and search are mirrored into the URL query so deep links and browser Back/Forward
 * restore the view.
 */
export default function NotificationsPage() {
  usePageTitle(notificationsCopy.title);

  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = readFilters(searchParams);

  const [items, setItems] = useState<NotificationItem[]>(() =>
    createInitialNotificationItems(),
  );

  const filtered = useMemo(() => {
    const q = (filters.q ?? '').trim().toLowerCase();
    return items.filter((item) => {
      if (filters.status === 'unread' && item.read) return false;
      if (filters.category !== 'all' && item.category !== filters.category) return false;
      if (q) {
        const hay = `${item.id} ${item.title} ${item.description} ${item.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, filters]);

  const totalCount = notificationRecords.length;
  const unreadCount = items.filter((i) => !i.read).length;
  const visibleCount = filtered.length;

  function applyParams(patch: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === '') next.delete(key);
      else next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  }

  function handleFilterChange(patch: Partial<NotificationFiltersState>) {
    const nextPatch: Record<string, string | null> = {};
    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined) continue;
      if (key === 'q') nextPatch.q = value === '' ? null : value;
      else nextPatch[key] = value;
    }
    applyParams(nextPatch);
  }

  function handleMarkRead(id: string) {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, read: true } : item)),
    );
    toast(toasts.markRead(id));
  }

  function handleMarkAllRead() {
    const unreadCount = items.filter((i) => !i.read).length;
    if (unreadCount === 0) return;
    setItems((current) => current.map((item) => ({ ...item, read: true })));
    toast(toasts.markAllRead);
  }

  return (
    <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-gutter-lg pb-gutter-xl">
      <NotificationsHeader onMarkAllRead={handleMarkAllRead} />

      <NotificationFilters
        filters={filters}
        onChange={handleFilterChange}
        totalCount={totalCount}
        unreadCount={unreadCount}
      />

      <p
        id="notifications-search-feedback"
        aria-live="polite"
        className="font-body text-body-sm text-on-surface-variant"
      >
        {visibleCount === 0
          ? filterCopy.counts(totalCount, unreadCount)
          : `${visibleCount} of ${totalCount} demonstration notifications`}
      </p>

      {visibleCount === 0 ? (
        <NotificationEmptyState />
      ) : (
        <NotificationList records={filtered} onMarkRead={handleMarkRead} />
      )}
    </div>
  );
}

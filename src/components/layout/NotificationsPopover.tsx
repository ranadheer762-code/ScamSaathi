import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ArrowRight, Bell, Check } from 'lucide-react';
import { IconButton } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useNotificationsStore } from '@/store/useNotificationsStore';

interface PanelPosition {
  top: number;
  left: number;
  maxHeight: number;
}

/**
 * Topbar notifications popover with a synthetic demo feed.
 * Unread state is shared with the sidebar through the notifications store.
 */
export function NotificationsPopover() {
  const titleId = useId();
  const panelId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<PanelPosition | null>(null);

  const notifications = useNotificationsStore((state) => state.notifications);
  const markRead = useNotificationsStore((state) => state.markRead);
  const unreadCount = notifications.filter((notification) => !notification.read).length;

  const close = useCallback((restoreFocus: boolean) => {
    setOpen(false);
    setPosition(null);
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    const panel = panelRef.current;
    if (!trigger || !panel) return;

    const triggerRect = trigger.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect();
    const padding = 8;
    const gap = 8;

    const left = Math.min(
      Math.max(triggerRect.right - panelRect.width, padding),
      Math.max(padding, window.innerWidth - panelRect.width - padding),
    );

    let top = triggerRect.bottom + gap;
    if (
      top + panelRect.height > window.innerHeight - padding &&
      triggerRect.top - gap - panelRect.height >= padding
    ) {
      top = triggerRect.top - gap - panelRect.height;
    }

    const maxHeight = Math.max(160, window.innerHeight - top - padding);
    setPosition({ top, left, maxHeight });
  }, []);

  useLayoutEffect(() => {
    if (open) updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const frame = window.requestAnimationFrame(() => {
      panelRef.current?.focus({ preventScroll: true });
    });

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node | null;
      if (!target) return;
      if (panelRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      close(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        close(true);
      }
    }

    function handleViewportChange() {
      updatePosition();
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, true);

    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, true);
    };
  }, [open, close, updatePosition]);

  function handleMarkRead(id: string) {
    markRead(id);
    window.requestAnimationFrame(() => {
      panelRef.current?.focus({ preventScroll: true });
    });
  }

  function handlePanelKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close(true);
    }
  }

  const triggerLabel =
    unreadCount > 0
      ? `Notifications (${unreadCount} unread, synthetic demo)`
      : 'Notifications (synthetic demo)';

  return (
    <>
      <IconButton
        ref={triggerRef}
        icon={Bell}
        label={triggerLabel}
        showBadge={unreadCount > 0}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((current) => !current)}
        className="max-lg:min-h-11 max-lg:min-w-11"
      />

      {open
        ? createPortal(
            <div
              ref={panelRef}
              id={panelId}
              role="dialog"
              aria-labelledby={titleId}
              tabIndex={-1}
              onKeyDown={handlePanelKeyDown}
              style={
                position
                  ? {
                      top: position.top,
                      left: position.left,
                      maxHeight: position.maxHeight,
                    }
                  : { top: 0, left: 0, visibility: 'hidden' }
              }
              className="animate-popover fixed z-50 flex w-80 max-w-[calc(100vw-1rem)] flex-col overflow-hidden rounded-md border border-outline bg-surface shadow-sm focus:outline-none"
            >
              <div className="flex shrink-0 items-center justify-between gap-gutter-sm border-b border-outline px-gutter-lg py-gutter-md">
                <h2 id={titleId} className="font-title text-title-sm text-on-surface">
                  Notifications
                </h2>
                <span className="font-label text-label-sm text-on-surface-variant">
                  Synthetic demo · {unreadCount} unread
                </span>
              </div>

              <ul className="min-h-0 flex-1 divide-y divide-outline-subtle overflow-y-auto">
                {notifications.map((notification) => (
                  <li
                    key={notification.id}
                    className="flex flex-col gap-gutter-xs px-gutter-lg py-gutter-md transition-colors duration-state-change hover:bg-surface-elevated"
                  >
                    <div className="flex items-start gap-gutter-sm">
                      <span
                        aria-hidden="true"
                        className={cn(
                          'mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full',
                          notification.read ? 'bg-transparent' : 'bg-primary',
                        )}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-gutter-sm">
                          <span
                            className={cn(
                              'font-label text-label-md',
                              notification.read ? 'text-on-surface-variant' : 'text-on-surface',
                            )}
                          >
                            {notification.title}
                          </span>
                          <span className="shrink-0 font-body text-body-sm tabular-nums text-on-surface-variant">
                            {notification.timeAgo}
                          </span>
                        </div>
                        <p className="mt-gutter-xs font-body text-body-sm text-on-surface-variant">
                          {notification.body}
                        </p>
                        <div className="mt-gutter-sm flex items-center justify-between gap-gutter-sm">
                          <span className="font-label text-label-sm text-on-surface-variant">
                            {notification.read ? 'Read' : 'Unread'} · demo
                          </span>
                          {notification.read ? (
                            <span className="inline-flex items-center gap-1 font-label text-label-sm text-on-surface-variant">
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              Read
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleMarkRead(notification.id)}
                              className="inline-flex items-center gap-1 rounded border border-primary bg-surface px-2.5 py-1.5 font-label text-label-sm text-on-surface transition-colors duration-state-change hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary max-lg:min-h-11"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              Mark as read
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="shrink-0 border-t border-outline px-gutter-lg py-gutter-sm">
                <Link
                  to="/notifications"
                  onClick={() => close(false)}
                  className="flex items-center justify-between gap-gutter-sm rounded px-1 py-1.5 font-label text-label-lg text-on-surface transition-colors duration-state-change hover:bg-surface-elevated hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary max-lg:min-h-11"
                >
                  <span>View all notifications</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                <p className="mt-1 px-1 font-body text-body-sm text-on-surface-variant">
                  Synthetic demo feed. No live alerts.
                </p>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

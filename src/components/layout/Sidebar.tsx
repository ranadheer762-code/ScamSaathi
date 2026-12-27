import { useEffect, useRef, type RefObject } from 'react';
import { Link } from 'react-router-dom';
import { Lock, X } from 'lucide-react';
import { IconButton, useToast } from '@/components/ui';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useNotificationsStore } from '@/store/useNotificationsStore';
import { cn } from '@/lib/cn';
import { primaryNavItems, secondaryNavItems } from '@/components/layout/navigation';
import { SidebarItem } from '@/components/layout/SidebarItem';
import { BrandMark } from '@/components/layout/BrandMark';

export interface SidebarProps {
  /** Controls the off-canvas drawer below the lg breakpoint. */
  mobileOpen: boolean;
  onClose: () => void;
  /** Element that receives focus when the drawer closes. */
  returnFocusRef: RefObject<HTMLButtonElement | null>;
}

export function Sidebar({ mobileOpen, onClose, returnFocusRef }: SidebarProps) {
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const asideRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const { toast } = useToast();
  const unreadCount = useNotificationsStore(
    (state) => state.notifications.filter((notification) => !notification.read).length,
  );

  // Drawer keyboard behavior: Escape closes, Tab stays inside, focus returns to the menu button.
  useEffect(() => {
    const drawerActive = mobileOpen && !isDesktop;
    if (!drawerActive) return;

    const aside = asideRef.current;
    if (!aside) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const initialFocus =
      closeButtonRef.current ??
      aside.querySelector<HTMLElement>('a[href], button:not([disabled])');
    initialFocus?.focus({ preventScroll: true });

    function getDrawerFocusable(): HTMLElement[] {
      if (!aside) return [];
      return Array.from(
        aside.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      ).filter((element) => element.getClientRects().length > 0);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = getDrawerFocusable();
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !aside?.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !aside?.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      const trigger = returnFocusRef.current;
      if (trigger && trigger.getClientRects().length > 0) {
        trigger.focus({ preventScroll: true });
      } else if (previouslyFocused && previouslyFocused.getClientRects().length > 0) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [mobileOpen, isDesktop, returnFocusRef]);

  const drawerHidden = !isDesktop && !mobileOpen;

  return (
    <aside
      id="app-sidebar"
      ref={asideRef}
      aria-label="Primary navigation"
      aria-hidden={drawerHidden || undefined}
      inert={drawerHidden}
      className={cn(
        'theme-inverse fixed inset-y-0 left-0 z-40 flex w-[264px] max-w-[calc(100vw-3rem)] flex-col justify-between overflow-y-auto border-r border-outline bg-surface-sidebar text-on-surface-sidebar transition-transform duration-surface-enter ease-surface-enter lg:sticky lg:bottom-auto lg:left-auto lg:top-0 lg:z-30 lg:h-screen lg:w-[68px] lg:max-w-none lg:shrink-0 lg:translate-x-0 lg:overflow-visible',
        mobileOpen ? 'visible translate-x-0' : 'invisible -translate-x-full lg:visible',
      )}
    >
      <div className="flex flex-col lg:items-center">
        {/* Brand symbol */}
        <div className="flex h-14 w-full items-center justify-between border-b border-outline px-gutter-lg lg:justify-center lg:px-0">
          <Link
            to="/overview"
            onClick={onClose}
            aria-label="ScamSaathi Overview"
            className="group relative flex min-h-11 items-center gap-gutter-sm rounded px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:h-10 lg:w-10 lg:min-h-0 lg:justify-center lg:px-0"
          >
            <BrandMark />
            <span className="font-title text-title-sm text-on-surface lg:hidden">ScamSaathi</span>
            <span
              role="tooltip"
              aria-hidden="true"
              className="pointer-events-none invisible absolute left-full top-1/2 z-50 ml-3 hidden -translate-x-1 -translate-y-1/2 whitespace-nowrap rounded border border-outline bg-surface px-gutter-md py-1.5 font-label text-label-md text-on-surface opacity-0 shadow-sm transition-[opacity,transform,visibility] duration-150 ease-out group-hover:visible group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:visible group-focus-visible:translate-x-0 group-focus-visible:opacity-100 lg:block"
            >
              ScamSaathi
            </span>
          </Link>

          <IconButton
            ref={closeButtonRef}
            icon={X}
            label="Close navigation"
            variant="ghost"
            size="md"
            onClick={onClose}
            className="max-lg:min-h-11 max-lg:min-w-11 lg:hidden"
          />
        </div>

        {/* Navigation items */}
        <nav
          aria-label="Main navigation"
          className="flex w-full flex-col gap-gutter-sm px-gutter-md py-gutter-lg lg:items-center lg:px-0"
        >
          {primaryNavItems.map((item) => (
            <SidebarItem
              key={item.to}
              item={item}
              showUnreadDot={item.to === '/scam-alerts' && unreadCount > 0}
              onNavigate={onClose}
            />
          ))}

          <div
            aria-hidden="true"
            className="my-gutter-xs w-full border-t border-outline-subtle lg:w-6"
          />

          {secondaryNavItems.map((item) => (
            <SidebarItem key={item.to} item={item} onNavigate={onClose} />
          ))}
        </nav>
      </div>

      {/* Privacy status */}
      <div className="relative flex items-center justify-center border-t border-outline py-gutter-md">
        <button
          type="button"
          aria-label="Anonymized sharing active"
          onClick={() => toast('Synthetic demo: anonymized sharing is active.')}
          className="group relative flex min-h-11 w-full items-center gap-gutter-md rounded border border-transparent px-gutter-md text-on-surface-variant transition-colors duration-state-change hover:bg-surface-elevated hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:h-10 lg:w-10 lg:min-h-0 lg:justify-center lg:gap-0 lg:px-0"
        >
          <Lock className="h-5 w-5 shrink-0 text-on-surface" aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate text-left font-label text-label-lg lg:hidden">
            Anonymized sharing
          </span>
          <span
            role="tooltip"
            aria-hidden="true"
            className="pointer-events-none invisible absolute left-full top-1/2 z-50 ml-3 hidden -translate-x-1 -translate-y-1/2 whitespace-nowrap rounded border border-outline bg-surface px-gutter-md py-1.5 font-label text-label-md text-on-surface opacity-0 shadow-sm transition-[opacity,transform,visibility] duration-150 ease-out group-hover:visible group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:visible group-focus-visible:translate-x-0 group-focus-visible:opacity-100 lg:block"
          >
            Anonymized Sharing Active
          </span>
        </button>
      </div>
    </aside>
  );
}

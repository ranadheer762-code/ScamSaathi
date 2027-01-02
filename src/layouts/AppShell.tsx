import { useEffect, useRef, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '@/components/layout/Sidebar';
import { BottomNav } from '@/components/layout/BottomNav';
import { TopBar } from '@/components/layout/TopBar';
import { useMediaQuery } from '@/hooks/useMediaQuery';

/**
 * Shared application shell for authenticated dashboard screens.
 * Navigation is icon-only on desktop and an off-canvas drawer below the lg breakpoint.
 */
export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  useEffect(() => {
    if (isDesktop) setMobileOpen(false);
  }, [isDesktop]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  return (
    <div className="flex min-h-screen bg-surface text-on-surface">
      {mobileOpen ? (
        <div
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-primary/20 lg:hidden"
        />
      ) : null}

      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        returnFocusRef={menuButtonRef}
      />

      <div className="flex min-w-0 flex-1 flex-col bg-canvas">
        <TopBar
          mobileOpen={mobileOpen}
          onOpenSidebar={() => setMobileOpen(true)}
          menuButtonRef={menuButtonRef}
        />

        <main className="animate-page-enter mx-auto flex w-full max-w-content flex-1 flex-col gap-gutter-xl px-gutter-xl py-gutter-xl max-lg:pb-24 lg:px-8">
          <Outlet />
        </main>

        <BottomNav onMore={() => setMobileOpen(true)} />
      </div>
    </div>
  );
}

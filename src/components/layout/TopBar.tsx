import type { RefObject } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Menu, ShieldPlus } from 'lucide-react';
import { Button, IconButton } from '@/components/ui';
import { GlobalSearch } from '@/components/layout/GlobalSearch';
import { NotificationsPopover } from '@/components/layout/NotificationsPopover';
import { ProfileMenu } from '@/components/layout/ProfileMenu';
import { useAuthStore } from '@/store/useAuthStore';

export interface TopBarProps {
  mobileOpen: boolean;
  onOpenSidebar: () => void;
  menuButtonRef: RefObject<HTMLButtonElement | null>;
}

export function TopBar({ mobileOpen, onOpenSidebar, menuButtonRef }: TopBarProps) {
  const navigate = useNavigate();
  const signOutDemo = useAuthStore((state) => state.signOutDemo);

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-gutter-sm border-b border-edge bg-surface px-gutter-md sm:gap-gutter-lg sm:px-gutter-xl">
      <div className="flex min-w-0 flex-1 items-center gap-gutter-sm sm:gap-gutter-md">
        <IconButton
          ref={menuButtonRef}
          icon={Menu}
          label="Open navigation"
          variant="ghost"
          size="md"
          onClick={onOpenSidebar}
          aria-expanded={mobileOpen}
          aria-controls="app-sidebar"
          className="shrink-0 max-lg:min-h-11 max-lg:min-w-11 lg:hidden"
        />

        <GlobalSearch />
      </div>

      <div className="flex shrink-0 items-center gap-gutter-sm sm:gap-gutter-md">
        <Button
          variant="primary"
          size="md"
          aria-label="New Investigation"
          leftIcon={<ShieldPlus className="h-4 w-4" aria-hidden="true" />}
          onClick={() => navigate('/investigations/new')}
          className="max-sm:min-h-11 max-sm:min-w-11 max-sm:w-11 max-sm:px-0 max-lg:min-h-11"
        >
          <span className="hidden sm:inline">New Investigation</span>
        </Button>

        <Button
          variant="secondary"
          size="md"
          leftIcon={<LogOut className="h-4 w-4" aria-hidden="true" />}
          onClick={() => {
            signOutDemo();
            navigate('/login', { replace: true });
          }}
          className="hidden max-lg:min-h-11 lg:inline-flex"
        >
          Sign out
        </Button>

        <NotificationsPopover />
        <ProfileMenu />
      </div>
    </header>
  );
}

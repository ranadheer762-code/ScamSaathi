import { ChevronDown, LogOut, Settings, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DropdownMenu } from '@/components/ui';
import { useAuthStore } from '@/store/useAuthStore';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  const first = parts[0]![0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1]![0] ?? '') : '';
  return `${first}${last}`.toUpperCase();
}

/**
 * Topbar profile menu using the signed-in demo session's username.
 * Log out clears the frontend-only demonstration session and returns to the sign-in screen.
 */
export function ProfileMenu() {
  const navigate = useNavigate();
  const signOutDemo = useAuthStore((state) => state.signOutDemo);
  const session = useAuthStore((state) => state.session);
  const username = session?.name?.trim() ?? '';
  const initials = getInitials(username);

  return (
    <div className="shrink-0 border-l border-outline pl-gutter-sm max-lg:border-l-0 max-lg:pl-0">
      <DropdownMenu
        align="end"
        ariaLabel="Profile menu"
        trigger={
          <button
            type="button"
            aria-label="Open profile menu"
            className="flex shrink-0 items-center justify-center gap-gutter-sm rounded-lg p-1 transition-colors duration-state-change hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary max-lg:min-h-11 max-lg:min-w-11"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary font-label text-label-md text-on-primary">
              {initials}
            </span>
            {username ? (
              <span className="hidden min-w-0 items-center text-left md:flex">
                <span className="truncate font-label text-label-md leading-tight text-on-surface">
                  {username}
                </span>
              </span>
            ) : null}
            <ChevronDown className="hidden h-4 w-4 shrink-0 text-on-surface-variant md:block" aria-hidden="true" />
          </button>
        }
        header={
          username ? (
            <div className="flex min-w-0 flex-col">
              <p className="truncate font-label text-label-md text-on-surface">{username}</p>
            </div>
          ) : undefined
        }
        items={[
          {
            id: 'settings',
            label: 'Workspace Settings',
            icon: Settings,
            href: '/settings',
          },
          {
            id: 'privacy',
            label: 'Privacy Controls',
            icon: Shield,
            href: '/settings',
          },
          {
            id: 'logout',
            label: 'Log out',
            icon: LogOut,
            separatorBefore: true,
            onSelect: () => {
              signOutDemo();
              navigate('/login', { replace: true });
            },
          },
        ]}
      />
    </div>
  );
}

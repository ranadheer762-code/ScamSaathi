import { ChevronDown, LogOut, Settings, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DropdownMenu } from '@/components/ui';
import { getProfileInitials } from '@/lib/demoSession';
import { useAuthStore } from '@/store/useAuthStore';
import { useSettingsStore } from '@/store/useSettingsStore';

/**
 * Topbar profile menu using the shared profile store as the single UI identity source.
 * The profile store is seeded from the signed-in demo session and updated by Profile Settings.
 * Sign out clears the frontend-only demonstration session and returns to the sign-in screen.
 */
export function ProfileMenu() {
  const navigate = useNavigate();
  const signOutDemo = useAuthStore((state) => state.signOutDemo);
  const profile = useSettingsStore((state) => state.profile);
  const username = (profile.displayName || profile.fullName).trim();
  const initials = getProfileInitials(username);

  return (
    <div className="shrink-0 border-l border-outline pl-gutter-sm max-lg:border-l-0 max-lg:pl-0">
      <DropdownMenu
        align="end"
        ariaLabel="Profile menu"
        className="w-56"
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
            label: 'Settings',
            icon: Settings,
            onSelect: () => navigate('/settings'),
          },
          {
            id: 'privacy',
            label: 'Privacy',
            icon: Shield,
            onSelect: () => navigate('/settings#sec-privacy'),
          },
          {
            id: 'logout',
            label: 'Sign out',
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

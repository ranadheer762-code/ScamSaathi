import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/cn';
import type { NavItem } from '@/components/layout/navigation';

export interface SidebarItemProps {
  item: NavItem;
  showUnreadDot?: boolean;
  onNavigate?: () => void;
}

export function SidebarItem({ item, showUnreadDot = false, onNavigate }: SidebarItemProps) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      aria-label={item.label}
      className={({ isActive }) => {
        const base =
          'group relative flex min-h-11 w-full items-center gap-gutter-md rounded-lg border px-gutter-md font-label text-label-lg transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:h-10 lg:min-h-0 lg:w-10 lg:justify-center lg:gap-0 lg:px-0';
        if (isActive) {
          return cn(
            base,
            'border-primary bg-primary-container text-on-surface before:absolute before:left-0 before:top-1/2 before:h-5 before:w-[3px] before:-translate-y-1/2 before:rounded-r before:bg-primary before:content-[""] lg:before:-left-3',
          );
        }
        return cn(
          base,
          'border-transparent text-on-surface-variant hover:bg-surface-elevated hover:text-on-surface',
        );
      }}
    >
      <span className="relative inline-flex shrink-0">
        <Icon className="h-5 w-5 text-on-surface" aria-hidden="true" />
        {showUnreadDot ? (
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 h-1.5 w-1.5 rounded-full bg-primary"
          />
        ) : null}
      </span>

      <span className="min-w-0 flex-1 truncate lg:hidden">{item.label}</span>

      <span
        role="tooltip"
        aria-hidden="true"
        className="pointer-events-none invisible absolute left-full top-1/2 z-50 ml-3 hidden -translate-x-1 -translate-y-1/2 whitespace-nowrap rounded border border-outline bg-surface px-gutter-md py-1.5 font-label text-label-md text-on-surface opacity-0 shadow-md transition-[opacity,transform,visibility] duration-150 ease-out group-hover:visible group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:visible group-focus-visible:translate-x-0 group-focus-visible:opacity-100 lg:block"
      >
        {item.label}
      </span>
    </NavLink>
  );
}

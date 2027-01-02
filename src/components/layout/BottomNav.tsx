import { BellRing, History, LayoutDashboard, Menu, ShieldPlus } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/cn';

const items = [
  { to: '/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/investigations/new', label: 'Check', icon: ShieldPlus },
  { to: '/investigation-history', label: 'History', icon: History },
  { to: '/scam-alerts', label: 'Alerts', icon: BellRing },
];

const itemClass = 'flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 font-label text-label-md';

export function BottomNav({ onMore }: { onMore: () => void }) {
  return (
    <nav
      aria-label="Quick navigation"
      className="fixed inset-x-0 bottom-0 z-20 flex border-t border-outline bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end
          className={({ isActive }) => cn(itemClass, isActive ? 'font-bold text-primary' : 'text-on-surface-variant')}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
          {label}
        </NavLink>
      ))}
      <button type="button" onClick={onMore} className={cn(itemClass, 'text-on-surface-variant')}>
        <Menu className="h-5 w-5" aria-hidden="true" />
        More
      </button>
    </nav>
  );
}

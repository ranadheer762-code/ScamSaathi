import type { ReactNode } from 'react';
import { Inbox, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon: Icon = Inbox, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-gutter-md rounded-lg border border-outline bg-surface-card px-6 py-16 text-center',
        'rounded-lg border border-dashed border-outline-strong bg-surface-card',
        className,
      )}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-outline bg-surface-elevated text-on-surface-variant">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <h2 className="font-title text-title-md text-on-surface">{title}</h2>
      {description ? (
        <p className="max-w-md font-body text-body-sm text-on-surface-variant">{description}</p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

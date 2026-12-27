import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Breadcrumbs, type BreadcrumbItem } from '@/components/ui/Breadcrumbs';

export interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  breadcrumbs?: BreadcrumbItem[];
  /** Badges or chips shown next to the title. */
  meta?: ReactNode;
  /** Small label above the title. */
  eyebrow?: ReactNode;
  actions?: ReactNode;
  bordered?: boolean;
  className?: string;
}

export function PageHeader({
  title,
  description,
  breadcrumbs,
  meta,
  eyebrow,
  actions,
  bordered = true,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        'flex flex-col gap-gutter-md',
        bordered && 'border-b border-outline-subtle pb-gutter-lg',
        className,
      )}
    >
      {breadcrumbs && breadcrumbs.length > 0 ? <Breadcrumbs items={breadcrumbs} /> : null}

      <div className="flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-end">
        <div className="flex min-w-0 flex-col gap-gutter-xs">
          {eyebrow ? (
            <span className="font-label text-label-sm text-on-surface-variant">
              {eyebrow}
            </span>
          ) : null}
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-display-sm text-balance text-on-surface">{title}</h1>
            {meta}
          </div>
          {description ? (
            <p className="max-w-3xl text-pretty font-body text-body-md text-on-surface-variant">
              {description}
            </p>
          ) : null}
        </div>

        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-gutter-sm">{actions}</div>
        ) : null}
      </div>
    </header>
  );
}

import React, { type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: ReactNode;
  href?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav
      className="flex flex-wrap items-center gap-gutter-xs font-label text-label-sm text-on-surface-variant"
      aria-label="Breadcrumb"
    >
      {items.map((item, index) => {
        const last = index === items.length - 1;
        return (
          <React.Fragment key={index}>
            {item.href ? (
              <a
                href={item.href}
                className="max-lg:inline-flex max-lg:min-h-11 max-lg:items-center transition-colors duration-state-change hover:text-on-surface focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
              >
                {item.label}
              </a>
            ) : (
              <span className="text-on-surface">{item.label}</span>
            )}
            {!last && <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

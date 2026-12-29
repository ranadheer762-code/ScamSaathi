import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/Button';

export interface PaginationProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  className?: string;
  showBoundary?: boolean;
}

export function Pagination({
  page,
  pageCount,
  onPageChange,
  className,
  showBoundary = true,
}: PaginationProps) {
  const isFirst = page <= 1;
  const isLast = page >= pageCount;
  const delta = 2;
  const left = Math.max(1, page - delta);
  const right = Math.min(pageCount, page + delta);
  const shouldShowLeftDots = left > 2;
  const shouldShowRightDots = right < pageCount - 1;

  const pages: Array<number | 'dots'> = [];
  if (showBoundary && page > 1) pages.push(1);
  if (shouldShowLeftDots) pages.push('dots');
  for (let i = left; i <= right; i++) pages.push(i);
  if (shouldShowRightDots) pages.push('dots');
  if (showBoundary && page < pageCount) pages.push(pageCount);

  return (
    <nav
      aria-label="Pagination"
      className={cn('flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md', className)}
    >
      <div className="flex items-center gap-gutter-xs">
        <Button
          variant="outline"
          size="sm"
          disabled={isFirst}
          onClick={() => onPageChange(Math.max(1, page - 1))}
        >
          <ChevronLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </Button>
        {pages.map((item, index) => {
          if (item === 'dots') {
            return (
              <span key={index} className="font-label text-label-sm text-on-surface-variant">
                …
              </span>
            );
          }
          const active = item === page;
          return (
            <button
              key={item}
              type="button"
              aria-label={`Page ${item}`}
              aria-current={active ? 'page' : undefined}
              onClick={() => onPageChange(item)}
              className={cn(
                'w-8 min-h-[44px] rounded-lg font-label text-label-sm tabular-nums transition-colors duration-state-change',
                active
                  ? 'bg-primary text-on-primary border border-primary'
                  : 'bg-surface text-on-surface border border-outline-strong hover:bg-surface-elevated',
              )}
            >
              {item}
            </button>
          );
        })}
        <Button
          variant="outline"
          size="sm"
          disabled={isLast}
          onClick={() => onPageChange(Math.min(pageCount, page + 1))}
        >
          <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}

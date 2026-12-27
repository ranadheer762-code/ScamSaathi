import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';
import { cn } from '@/lib/cn';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';

export type DataTableAlign = 'left' | 'center' | 'right';

export interface DataTableColumn<T> {
  id: string;
  header: ReactNode;
  cell: (row: T, rowIndex: number) => ReactNode;
  align?: DataTableAlign;
  className?: string;
  headerClassName?: string;
  width?: string;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T, index: number) => string | number;
  loading?: boolean;
  loadingRows?: number;
  error?: ReactNode;
  emptyState?: ReactNode;
  ariaLabel?: string;
  caption?: string;
  /** "bordered" matches the rounded, header-filled Stitch tables. "standard" uses top/bottom rules. */
  variant?: 'standard' | 'bordered';
  onRowClick?: (row: T, index: number) => void;
  rowClassName?: (row: T, index: number) => string | undefined;
  /** When provided, rows render as cards below 640px. */
  mobileCard?: (row: T, index: number) => ReactNode;
  className?: string;
}

const alignClasses: Record<DataTableAlign, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading = false,
  loadingRows = 5,
  error,
  emptyState,
  ariaLabel,
  caption,
  variant = 'bordered',
  onRowClick,
  rowClassName,
  mobileCard,
  className,
}: DataTableProps<T>) {
  const isBordered = variant === 'bordered';
  const wrapperClass = isBordered
    ? 'overflow-x-auto rounded-md border border-outline bg-surface'
    : 'w-full overflow-x-auto border-y border-outline';
  const headRowClass = isBordered
    ? 'border-b border-edge bg-surface-elevated'
    : 'border-b border-edge';
  const thBase =
    'whitespace-nowrap font-label text-label-md font-semibold text-on-surface';
  const thPad = isBordered ? 'px-4 py-3' : 'px-gutter-md py-3';
  const tdPad = isBordered ? 'px-4 py-3' : 'px-gutter-md py-gutter-md';

  if (error && !loading) {
    return <div className={className}>{error}</div>;
  }

  if (!loading && rows.length === 0) {
    return (
      <div className={className}>
        {emptyState ?? (
          <EmptyState
            icon={Inbox}
            title="No records found"
            description="There is nothing to show right now. Adjust your filters or check again later."
          />
        )}
      </div>
    );
  }

  return (
    <div className={className}>
      <div className={cn(wrapperClass, mobileCard ? 'hidden sm:block' : undefined)}>
        <table className="w-full border-collapse text-left" aria-label={ariaLabel}>
          {caption ? <caption className="sr-only">{caption}</caption> : null}
          <thead>
            <tr className={headRowClass}>
              {columns.map((column) => (
                <th
                  key={column.id}
                  scope="col"
                  style={column.width ? { width: column.width } : undefined}
                  className={cn(
                    thBase,
                    thPad,
                    alignClasses[column.align ?? 'left'],
                    column.headerClassName,
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody
            className={cn('divide-y divide-outline-subtle', isBordered && 'bg-surface')}
            aria-busy={loading || undefined}
          >
            {loading
              ? Array.from({ length: loadingRows }).map((_, rowIndex) => (
                  <tr key={rowIndex}>
                    {columns.map((column) => (
                      <td
                        key={column.id}
                        className={cn(tdPad, alignClasses[column.align ?? 'left'])}
                      >
                        <Skeleton
                          className={cn(
                            'h-4',
                            column.align === 'right' ? 'ml-auto w-16' : 'w-full max-w-[140px]',
                          )}
                        />
                      </td>
                    ))}
                  </tr>
                ))
              : rows.map((row, rowIndex) => (
                  <tr
                    key={rowKey(row, rowIndex)}
                    onClick={onRowClick ? () => onRowClick(row, rowIndex) : undefined}
                    className={cn(
                      'transition-colors duration-state-change hover:bg-surface-elevated',
                      onRowClick && 'cursor-pointer',
                      rowClassName?.(row, rowIndex),
                    )}
                  >
                    {columns.map((column) => (
                      <td
                        key={column.id}
                        className={cn(
                          tdPad,
                          alignClasses[column.align ?? 'left'],
                          column.className,
                        )}
                      >
                        {column.cell(row, rowIndex)}
                      </td>
                    ))}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>

      {mobileCard ? (
        loading ? (
          <div className="flex flex-col gap-gutter-md sm:hidden" aria-hidden="true">
            {Array.from({ length: loadingRows }).map((_, index) => (
              <div key={index} className="flex flex-col gap-2 rounded-md border border-outline p-4">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-gutter-md sm:hidden">
            {rows.map((row, rowIndex) => (
              <div key={rowKey(row, rowIndex)}>{mobileCard(row, rowIndex)}</div>
            ))}
          </div>
        )
      ) : null}
    </div>
  );
}

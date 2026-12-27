import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  SearchX,
} from 'lucide-react';
import { Button } from '@/components/ui';
import { cn } from '@/lib/cn';
import {
  threatIntelCopy,
  type ThreatAdvisory,
  type ThreatSort,
  type ThreatSortKey,
} from '@/data/demoThreatIntelligence';
import { SeverityBadge, StatusBadge } from '@/features/threat-intelligence/AdvisoryBadges';

export interface IntelligenceRecordsProps {
  advisories: ThreatAdvisory[];
  selectedId: string | null;
  sort: ThreatSort | null;
  onSort: (key: ThreatSortKey) => void;
  onInspect: (id: string) => void;
  onResetFilters: () => void;
}

interface ColumnSpec {
  key: string;
  label: string;
  sortKey?: ThreatSortKey;
  className: string;
}

const columns: ColumnSpec[] = [
  { key: 'id', label: 'Advisory ID', sortKey: 'id', className: 'whitespace-nowrap' },
  { key: 'name', label: 'Threat Name', sortKey: 'name', className: '' },
  { key: 'category', label: 'Category', className: 'whitespace-nowrap' },
  { key: 'indicator', label: 'Indicator', className: '' },
  { key: 'severity', label: 'Severity', sortKey: 'severity', className: 'whitespace-nowrap' },
  { key: 'source', label: 'Source', className: '' },
  { key: 'status', label: 'Status', className: 'whitespace-nowrap' },
  { key: 'updated', label: 'Updated', sortKey: 'updated', className: 'whitespace-nowrap' },
  { key: 'action', label: 'Action', className: 'whitespace-nowrap text-right' },
];

function SortIndicator({ columnKey, sort }: { columnKey: ThreatSortKey; sort: ThreatSort | null }) {
  if (sort?.key === columnKey) {
    return sort.dir === 'asc' ? (
      <ArrowUp className="h-3 w-3 shrink-0" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3 w-3 shrink-0" aria-hidden="true" />
    );
  }
  return <ArrowUpDown className="h-3 w-3 shrink-0 opacity-50" aria-hidden="true" />;
}

/**
 * Threat Intelligence records section from the approved Stitch design.
 *
 * Desktop (lg+) shows the nine-column record table with sortable headers (Advisory ID, Threat
 * Name, Severity, Updated); below `lg` each record renders as the approved Stitch stacked card.
 * Both layouts share the same Inspect/Inspecting state and filtered/sorted data.
 */
export function IntelligenceRecords({
  advisories,
  selectedId,
  sort,
  onSort,
  onInspect,
  onResetFilters,
}: IntelligenceRecordsProps) {
  const { records, filters } = threatIntelCopy;

  function inspectLabel(item: ThreatAdvisory) {
    return item.id === selectedId ? records.inspectingLabel : records.inspectLabel;
  }

  function inspectButtonClass(selected: boolean, variant: 'table' | 'card') {
    return cn(
      'inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded border font-label text-label-sm font-medium transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
      variant === 'table' ? 'h-8 px-2.5' : 'h-9 px-3 max-sm:min-h-11',
      selected
        ? 'border-primary bg-primary text-on-primary'
        : 'border-outline bg-surface text-on-surface hover:bg-surface-elevated',
    );
  }

  return (
    <section aria-label={records.sectionAriaLabel} className="flex flex-col gap-4">
      {advisories.length === 0 ? (
        <div
          id="intel-empty-state"
          className="flex flex-col items-center gap-2 rounded-md border border-outline px-6 py-12 text-center"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-outline bg-surface-elevated text-on-surface-variant">
            <SearchX className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="font-title text-title-md text-on-surface">{filters.emptyHeading}</h2>
          <p className="max-w-md font-body text-body-sm leading-relaxed text-on-surface-variant">
            {filters.emptyBody}
          </p>
          <Button
            id="empty-reset-btn"
            type="button"
            variant="secondary"
            size="sm"
            onClick={onResetFilters}
            className="mt-1 !px-3.5"
          >
            {filters.resetFiltersLabel}
          </Button>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div
            id="intel-table-wrap"
            className="hidden overflow-x-auto rounded-md border border-outline bg-surface lg:block"
          >
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">{records.tableCaption}</caption>
              <thead>
                <tr className="border-b border-outline bg-surface-elevated">
                  {columns.map((column) => {
                    const sortKey = column.sortKey;
                    const ariaSort =
                      sortKey && sort?.key === sortKey
                        ? sort.dir === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : sortKey
                          ? 'none'
                          : undefined;
                    return (
                      <th
                        key={column.key}
                        scope="col"
                        aria-sort={ariaSort}
                        className={cn(
                          'px-3 py-3 font-label text-label-sm text-on-surface-variant',
                          column.className,
                        )}
                      >
                        {sortKey ? (
                          <button
                            type="button"
                            onClick={() => onSort(sortKey)}
                            aria-label={records.sortLabels[sortKey]}
                            className={cn(
                              'inline-flex items-center gap-1 rounded font-label text-label-sm text-on-surface-variant transition-colors duration-state-change hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                              column.className === 'whitespace-nowrap text-right' && 'justify-end',
                            )}
                          >
                            <span>{column.label}</span>
                            <SortIndicator columnKey={sortKey} sort={sort} />
                          </button>
                        ) : (
                          column.label
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-subtle bg-surface">
                {advisories.map((item) => {
                  const selected = item.id === selectedId;
                  return (
                    <tr
                      key={item.id}
                      data-advisory-row={item.id}
                      className={cn(
                        selected
                          ? 'bg-surface-elevated'
                          : 'transition-colors duration-150 hover:bg-surface-elevated/60',
                      )}
                    >
                      <td className="whitespace-nowrap px-3 py-3.5 align-top font-mono text-mono-sm font-medium text-on-surface">
                        {item.id}
                      </td>
                      <td className="max-w-[200px] px-3 py-3.5 align-top font-body text-body-sm font-medium text-on-surface">
                        {item.name}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 align-top font-body text-body-sm text-on-surface-variant">
                        {item.category}
                      </td>
                      <td className="max-w-[210px] px-3 py-3.5 align-top">
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span
                            className="block truncate font-mono text-mono-sm text-on-surface"
                            title={item.indicator}
                          >
                            {item.indicator}
                          </span>
                          <span className="font-label text-label-sm text-on-surface-variant">
                            {item.indicatorType}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 align-top">
                        <SeverityBadge severity={item.severity} />
                      </td>
                      <td className="max-w-[140px] px-3 py-3.5 align-top font-body text-body-sm text-on-surface-variant">
                        {item.source}
                      </td>
                      <td className="px-3 py-3.5 align-top">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 align-top font-body text-body-sm tabular-nums text-on-surface-variant">
                        {item.lastUpdatedLabel}
                      </td>
                      <td className="px-3 py-3.5 text-right align-top">
                        <button
                          type="button"
                          data-inspect-id={item.id}
                          aria-expanded={selected}
                          aria-controls="advisory-detail-panel"
                          aria-label={`${records.inspectAriaPrefix}${item.id}`}
                          onClick={() => onInspect(item.id)}
                          className={inspectButtonClass(selected, 'table')}
                        >
                          <span>{inspectLabel(item)}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile and tablet stacked cards (Stitch mobile card layout) */}
          <ul
            id="intel-cards"
            aria-label={records.cardsAriaLabel}
            className="flex flex-col gap-gutter-md lg:hidden"
          >
            {advisories.map((item) => {
              const selected = item.id === selectedId;
              return (
                <li key={item.id}>
                  <article
                    data-advisory-card={item.id}
                    className={cn(
                      'flex flex-col gap-gutter-sm rounded-md border p-gutter-lg transition-colors duration-150',
                      selected
                        ? 'border-primary/40 bg-surface-elevated'
                        : 'border-outline bg-surface',
                    )}
                  >
                    <div className="flex items-start justify-between gap-gutter-sm">
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="font-mono text-mono-sm font-medium text-on-surface">
                          {item.id}
                        </span>
                        <span className="font-body text-body-sm tabular-nums text-on-surface-variant">
                          {records.updatedPrefix}
                          {item.lastUpdatedLabel}
                        </span>
                      </div>
                      <button
                        type="button"
                        data-inspect-id={item.id}
                        aria-expanded={selected}
                        aria-controls="advisory-detail-panel"
                        aria-label={`${records.inspectAriaPrefix}${item.id}`}
                        onClick={() => onInspect(item.id)}
                        className={inspectButtonClass(selected, 'card')}
                      >
                        <span>{inspectLabel(item)}</span>
                      </button>
                    </div>

                    <div className="flex min-w-0 flex-col gap-1">
                      <h3 className="font-body text-body-md font-medium leading-snug text-on-surface">
                        {item.name}
                      </h3>
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="break-all font-mono text-mono-sm text-on-surface [overflow-wrap:anywhere]">
                          {item.indicator}
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant">
                          {item.indicatorType} · {item.category}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-outline-subtle pt-gutter-sm">
                      <div className="flex flex-wrap items-center gap-gutter-xs">
                        <SeverityBadge severity={item.severity} />
                        <StatusBadge status={item.status} />
                      </div>
                      <span className="font-body text-body-sm text-on-surface-variant">
                        {item.source}
                      </span>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}

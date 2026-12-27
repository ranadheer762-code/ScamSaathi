import React from 'react';
import { ChevronDown } from 'lucide-react';
import { investigationHistoryCopy } from '@/data/demoInvestigationHistory';
import { cn } from '@/lib/cn';

const { filters: filterCopy } = investigationHistoryCopy;

export interface InvestigationHistoryFilterState {
  q: string | null;
  type: string | null;
  risk: string | null;
  status: string | null;
  date: string | null;
}

export interface InvestigationHistoryFiltersProps {
  filters: InvestigationHistoryFilterState;
  onChange: (patch: Partial<InvestigationHistoryFilterState>) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
}

/**
 * Search and filter toolbar: search input plus four filter dropdowns
 * (type, risk, status, date) and a Reset control.
 */
export function InvestigationHistoryFilters({
  filters,
  onChange,
  onReset,
  hasActiveFilters,
}: InvestigationHistoryFiltersProps) {
  const typeOptions = [
    { value: 'all', label: filterCopy.typeAll },
    { value: 'URL', label: 'URL' },
    { value: 'Message', label: 'Message' },
    { value: 'SMS', label: 'SMS' },
    { value: 'Email', label: 'Email' },
    { value: 'Phone Number', label: 'Phone Number' },
  ];

  const riskOptions = [
    { value: 'all', label: filterCopy.riskAll },
    { value: 'High Risk', label: 'High Risk' },
    { value: 'Suspicious', label: 'Suspicious' },
    { value: 'Low Evidence of Risk', label: 'Low Evidence of Risk' },
    { value: 'Inconclusive', label: 'Inconclusive' },
  ];

  const statusOptions = [
    { value: 'all', label: filterCopy.statusAll },
    { value: 'Completed', label: 'Completed' },
    { value: 'Processing', label: 'Processing' },
    { value: 'Failed', label: 'Failed' },
  ];

  const dateOptions = [
    { value: 'all', label: filterCopy.dateAll },
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 90 days' },
  ];

  return (
    <section aria-label={filterCopy.sectionAriaLabel} className="flex flex-col xl:flex-row xl:items-center justify-between gap-gutter-md">
      <div className="relative flex-1 min-w-[280px] max-w-lg">
        <span
          aria-hidden="true"
          className="absolute left-gutter-md top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none flex items-center"
        >
          <span className="sr-only">Search</span>
        </span>
        <input
          id="history-search"
          type="search"
          aria-label={filterCopy.searchLabel}
          placeholder={filterCopy.searchPlaceholder}
          value={filters.q ?? ''}
          onChange={(event) => onChange({ q: event.target.value })}
          className="w-full h-9 pl-8 pr-8 bg-surface text-on-surface placeholder-on-surface-variant border border-outline-strong rounded font-body text-body-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-state-change"
        />
        {(filters.q ?? '') !== '' && (
          <button
            id="clear-search-btn"
            type="button"
            aria-label={filterCopy.clearSearch}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-on-surface-variant hover:text-on-surface rounded"
            onClick={() => onChange({ q: null })}
          >
            <span className="sr-only">{filterCopy.clearSearch}</span>
          </button>
        )}
      </div>

      <div className="flex items-center flex-wrap gap-gutter-sm">
        <FilterTrigger
          id="type-filter"
          ariaLabel="Investigation type"
          label={filterCopy.typeLabel}
          valueLabel={filters.type === null ? filterCopy.typeAll : String(filters.type)}
          options={typeOptions}
          activeValue={filters.type ?? 'all'}
          onSelect={(value) => onChange({ type: value === 'all' ? null : value })}
        />
        <FilterTrigger
          id="risk-filter"
          ariaLabel="Risk level"
          label={filterCopy.riskLabel}
          valueLabel={filters.risk === null ? filterCopy.riskAll : String(filters.risk)}
          options={riskOptions}
          activeValue={filters.risk ?? 'all'}
          onSelect={(value) => onChange({ risk: value === 'all' ? null : value })}
        />
        <FilterTrigger
          id="status-filter"
          ariaLabel="Investigation status"
          label={filterCopy.statusLabel}
          valueLabel={filters.status === null ? filterCopy.statusAll : String(filters.status)}
          options={statusOptions}
          activeValue={filters.status ?? 'all'}
          onSelect={(value) => onChange({ status: value === 'all' ? null : value })}
        />
        <FilterTrigger
          id="date-filter"
          ariaLabel="Date range"
          label={filterCopy.dateLabel}
          valueLabel={filters.date === null ? filterCopy.dateAll : String(filters.date)}
          options={dateOptions}
          activeValue={filters.date ?? 'all'}
          onSelect={(value) => onChange({ date: value === 'all' ? null : value })}
        />

        <button
          id="reset-filters-btn"
          type="button"
          hidden={!hasActiveFilters}
          className="inline-flex items-center gap-gutter-xs h-9 px-gutter-sm text-on-surface-variant hover:text-on-surface font-label text-label-md transition-colors duration-state-change whitespace-nowrap"
          onClick={onReset}
        >
          <span className="sr-only">Reset filters</span>
          {filterCopy.reset}
        </button>
      </div>
    </section>
  );
}

interface FilterTriggerProps {
  id: string;
  ariaLabel: string;
  label: string;
  valueLabel: string;
  options: Array<{ value: string; label: string }>;
  activeValue: string;
  onSelect: (value: string) => void;
}

function FilterTrigger({
  id,
  ariaLabel,
  label,
  valueLabel,
  options,
  activeValue,
  onSelect,
}: FilterTriggerProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="relative" data-dropdown={id}>
      <button
        type="button"
        id={id}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="dropdown-trigger inline-flex items-center gap-gutter-sm h-9 px-gutter-md bg-surface text-on-surface border border-primary rounded font-label text-label-md hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change whitespace-nowrap"
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="text-on-surface-variant">{label}</span>
        <span id={`${id}-label`}>{valueLabel}</span>
        <ChevronDown className="w-3.5 h-3.5 text-on-surface-variant" aria-hidden="true" />
      </button>
      <div
        className={cn(
          'dropdown-menu animate-popover absolute left-0 xl:right-0 xl:left-auto mt-gutter-xs w-52 bg-surface border border-outline rounded-md shadow-sm z-30 py-gutter-xs',
          open ? '' : 'hidden',
        )}
        hidden={!open}
        role="listbox"
        aria-label={ariaLabel}
      >
        {options.map((option) => (
          <button
            type="button"
            key={option.value}
            data-filter-group={id}
            data-value={option.value}
            className="filter-option w-full flex items-center justify-between px-gutter-md py-gutter-sm text-left font-body text-body-sm text-on-surface hover:bg-surface-elevated"
            onClick={() => {
              onSelect(option.value);
              setOpen(false);
            }}
          >
            <span>{option.label}</span>
            {option.value === activeValue && <CheckIcon className="w-3.5 h-3.5" aria-hidden="true" />}
          </button>
        ))}
      </div>
    </div>
  );
}

function CheckIcon({ className }: { className: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M5 13l4 4L19 7"
      />
    </svg>
  );
}

// React is needed for useState in FilterTrigger

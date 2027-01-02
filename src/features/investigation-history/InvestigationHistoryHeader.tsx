import { useEffect, useState } from 'react';
import { Calendar, ChevronDown, Download, FileSpreadsheet, FileJson } from 'lucide-react';
import { investigationHistoryCopy } from '@/data/demoInvestigationHistory';

const { demoBadge } = investigationHistoryCopy;

export interface InvestigationHistoryHeaderProps {
  dateValue: string;
  onDateChange: (value: string) => void;
  onExportCsv: () => void;
  onExportJson: () => void;
}

/**
 * Page header for Investigation History: breadcrumb-style title, Demonstration Data chip,
 * description, header date-range filter, and export actions.
 */
export function InvestigationHistoryHeader({
  dateValue,
  onDateChange,
  onExportJson,
  onExportCsv,
}: InvestigationHistoryHeaderProps) {
  const dateLabels: Record<string, string> = {
    all: 'All time',
    '7d': 'Last 7 days',
    '30d': 'Last 30 days',
    '90d': 'Last 90 days',
  };

  const [menu, setMenu] = useState<'header-date' | 'export' | null>(null);

  useEffect(() => {
    if (!menu) return;
    const trigger = () => document.querySelector<HTMLElement>(`[data-dropdown="${menu}"] > button`);
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      trigger()?.focus();
      setMenu(null);
    }
    function handlePointerDown(event: PointerEvent) {
      if (!(event.target as Element).closest(`[data-dropdown="${menu}"]`)) setMenu(null);
    }
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [menu]);

  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md pb-gutter-lg border-b border-outline-subtle">
      <div className="flex flex-col gap-gutter-xs">
        <div className="flex items-center gap-gutter-sm flex-wrap">
          <h1 className="font-display text-display-sm text-on-surface text-balance">
            {investigationHistoryCopy.title}
          </h1>
          <span className="inline-flex items-center px-gutter-sm py-0.5 bg-primary-container text-on-primary-container border border-outline rounded-sm font-label text-label-sm whitespace-nowrap">
            {demoBadge}
          </span>
        </div>
        <p className="font-body text-body-md text-on-surface-variant text-pretty">
          {investigationHistoryCopy.description}
        </p>
      </div>

      <div className="flex items-center flex-wrap gap-gutter-sm shrink-0">
        <div className="relative" data-dropdown="header-date">
          <button
            type="button"
            onClick={() => setMenu(menu === 'header-date' ? null : 'header-date')}
            id="header-date-btn"
            aria-haspopup="listbox"
            aria-expanded={menu === 'header-date'}
            className="dropdown-trigger inline-flex items-center gap-gutter-sm h-9 px-gutter-md bg-surface text-on-surface border border-primary rounded font-label text-label-md hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change whitespace-nowrap"
          >
            <Calendar className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
            <span className="date-label-display">
              {dateLabels[dateValue] ?? dateLabels.all}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-on-surface-variant" aria-hidden="true" />
          </button>
          <div className="dropdown-menu animate-popover absolute right-0 mt-gutter-xs w-44 bg-surface border border-outline rounded-md shadow-sm z-30 py-gutter-xs" hidden={menu !== 'header-date'} role="listbox" aria-label="Date range">
            {[
              { value: 'all', label: 'All time' },
              { value: '7d', label: 'Last 7 days' },
              { value: '30d', label: 'Last 30 days' },
              { value: '90d', label: 'Last 90 days' },
            ].map((option) => (
              <button
                type="button"
                key={option.value}
                data-filter-group="date"
                data-value={option.value}
                onClick={() => { onDateChange(option.value); setMenu(null); }}
                className="filter-option w-full flex items-center justify-between px-gutter-md py-gutter-sm text-left font-body text-body-sm text-on-surface hover:bg-surface-elevated"
              >
                <span>{option.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="relative" data-dropdown="export">
          <button
            type="button"
            onClick={() => setMenu(menu === 'export' ? null : 'export')}
            id="export-btn"
            aria-haspopup="menu"
            aria-expanded={menu === 'export'}
            className="dropdown-trigger inline-flex items-center justify-center gap-gutter-sm h-9 px-gutter-md bg-primary text-on-primary rounded font-label text-label-md hover:bg-primary-hover active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors,transform duration-state-change whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Export</span>
          </button>
          <div className="dropdown-menu animate-popover absolute right-0 mt-gutter-xs w-48 bg-surface border border-outline rounded-md shadow-sm z-30 py-gutter-xs" hidden={menu !== 'export'} role="menu" aria-label="Export options">
            <button
              type="button"
              data-export-format="CSV"
              className="export-option w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm text-left font-body text-body-sm text-on-surface hover:bg-surface-elevated"
              onClick={() => { onExportCsv(); setMenu(null); }}
            >
              <FileSpreadsheet className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
              <span>Export as CSV</span>
            </button>
            <button
              type="button"
              data-export-format="JSON"
              className="export-option w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm text-left font-body text-body-sm text-on-surface hover:bg-surface-elevated"
              onClick={() => { onExportJson(); setMenu(null); }}
            >
              <FileJson className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
              <span>Export as JSON</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

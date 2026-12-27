import { History, SearchX, ShieldPlus, RotateCcw } from 'lucide-react';
import { investigationHistoryCopy } from '@/data/demoInvestigationHistory';

const { empty } = investigationHistoryCopy;

/**
 * Empty state shown when no investigation history records exist at all.
 */
export function InvestigationHistoryNoHistory() {
  return (
    <div
      id="investigation-history-empty"
      className="border-t border-b border-outline py-16 px-gutter-lg flex flex-col items-center justify-center text-center gap-gutter-sm"
    >
      <span className="w-10 h-10 rounded-full bg-surface-elevated border border-outline flex items-center justify-center text-on-surface-variant">
        <History className="w-5 h-5" aria-hidden="true" />
      </span>
      <h2 className="font-title text-title-md text-on-surface">{empty.noHistoryHeading}</h2>
      <p className="max-w-md font-body text-body-sm text-on-surface-variant">
        {empty.noHistoryBody}
      </p>
      <a
        href="/investigations/new"
        className="mt-gutter-xs inline-flex items-center gap-gutter-sm h-9 px-gutter-md bg-primary text-on-primary rounded font-label text-label-md hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
      >
        <ShieldPlus className="h-4 w-4" aria-hidden="true" />
        <span>{empty.noHistoryAction}</span>
      </a>
    </div>
  );
}

/**
 * Empty state shown when filters/search match no records.
 */
export function InvestigationHistoryNoMatches({ onClearFilters }: { onClearFilters: () => void }) {
  return (
    <div
      id="investigation-history-no-matches"
      className="border-t border-b border-outline py-14 px-gutter-lg flex flex-col items-center justify-center text-center gap-gutter-sm"
    >
      <span className="w-10 h-10 rounded-full bg-surface-elevated border border-outline flex items-center justify-center text-on-surface-variant">
        <SearchX className="w-5 h-5" aria-hidden="true" />
      </span>
      <h2 className="font-title text-title-md text-on-surface">{empty.noMatchesHeading}</h2>
      <p className="max-w-md font-body text-body-sm text-on-surface-variant">
        {empty.noMatchesBody}
      </p>
      <button
        type="button"
        onClick={onClearFilters}
        className="mt-gutter-xs inline-flex items-center gap-gutter-xs h-9 px-gutter-md bg-surface text-on-surface border border-primary rounded font-label text-label-md hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{empty.noMatchesClear}</span>
      </button>
    </div>
  );
}

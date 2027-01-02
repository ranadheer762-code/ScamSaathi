import { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useToast } from '@/components/ui';
import { usePageTitle } from '@/hooks/usePageTitle';
import { copyToClipboard } from '@/lib/clipboard';
import {
  createInitialInvestigationHistoryItems,
  investigationHistoryCopy,
  type InvestigationHistoryItem,
  type InvestigationHistoryRecord,
} from '@/data/demoInvestigationHistory';
import { InvestigationHistoryDeleteModal } from '@/features/investigation-history/InvestigationHistoryDeleteModal';
import { InvestigationHistoryDetail } from '@/features/investigation-history/InvestigationHistoryDetail';
import {
  InvestigationHistoryFilters,
  type InvestigationHistoryFilterState,
} from '@/features/investigation-history/InvestigationHistoryFilters';
import { InvestigationHistoryHeader } from '@/features/investigation-history/InvestigationHistoryHeader';
import { InvestigationHistoryList } from '@/features/investigation-history/InvestigationHistoryList';
import { InvestigationHistoryNoHistory } from '@/features/investigation-history/InvestigationHistoryEmptyState';
import { InvestigationHistoryNoMatches } from '@/features/investigation-history/InvestigationHistoryEmptyState';
import { InvestigationHistoryOverview } from '@/features/investigation-history/InvestigationHistoryOverview';

const { filters: filterCopy, pagination: paginationCopy, toasts, delete: deleteCopy } =
  investigationHistoryCopy;

const DEFAULT_PAGE_SIZE = 7;
const PAGE_SIZE_OPTIONS = [7, 10, 25];

function readFilters(searchParams: URLSearchParams): InvestigationHistoryFilterState {
  return {
    q: searchParams.get('q') || null,
    type: searchParams.get('type') || null,
    risk: searchParams.get('risk') || null,
    status: searchParams.get('status') || null,
    date: searchParams.get('date') || null,
  };
}

function readPage(searchParams: URLSearchParams): number {
  const page = Number(searchParams.get('page'));
  return Number.isFinite(page) && page > 0 ? page : 1;
}

function filterRecords(
  items: InvestigationHistoryItem[],
  filters: InvestigationHistoryFilterState,
): InvestigationHistoryItem[] {
  const q = (filters.q ?? '').trim().toLowerCase();
  return items.filter((item) => {
    if (item.deleted) return false;
    if (filters.type && item.type !== filters.type) return false;
    if (filters.risk && item.risk !== filters.risk) return false;
    if (filters.status && item.status !== filters.status) return false;
    if (filters.date && filters.date !== 'all') {
      const limit =
        filters.date === '7d' ? 7 : filters.date === '30d' ? 30 : filters.date === '90d' ? 90 : 0;
      if (limit > 0 && item.daysAgo > limit) return false;
    }
    if (q) {
      const hay = `${item.id} ${item.title} ${item.artifact} ${item.type} ${item.risk}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

/**
 * Investigation History page (Phase 12), built against the approved Stitch reference
 * (desktop, tablet, mobile).
 *
 * Every record is a labelled synthetic demonstration fixture. Read state, deletion, and filters
 * are local to this preview (no network requests, no storage, no real history service). Filters
 * and page are mirrored into the URL query so deep links and browser Back/Forward restore the
 * view.
 */
export default function InvestigationHistoryPage() {
  usePageTitle(investigationHistoryCopy.title);

  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = readFilters(searchParams);
  const page = readPage(searchParams);

  const [items, setItems] = useState<InvestigationHistoryItem[]>(() =>
    createInitialInvestigationHistoryItems(),
  );
  const [detailRecord, setDetailRecord] = useState<InvestigationHistoryRecord | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{ id: string; title: string } | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // Escape closes the open row menu and returns focus to its trigger.
  useEffect(() => {
    if (!openMenuId) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      const triggers = document.querySelectorAll<HTMLElement>('[aria-haspopup="menu"][aria-expanded="true"]');
      [...triggers].find((element) => element.offsetParent)?.focus();
      setOpenMenuId(null);
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [openMenuId]);

  const filtered = useMemo(() => filterRecords(items, filters), [items, filters]);
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / DEFAULT_PAGE_SIZE));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIdx = (safePage - 1) * DEFAULT_PAGE_SIZE;
  const pageItems = filtered.slice(startIdx, startIdx + DEFAULT_PAGE_SIZE);

  const activeItems = items.filter((i) => !i.deleted);

  function applyParams(patch: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === '') next.delete(key);
      else next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  }

  function handleFilterChange(patch: Partial<InvestigationHistoryFilterState>) {
    const nextPatch: Record<string, string | null> = {};
    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined) continue;
      if (key === 'q') nextPatch.q = value === '' ? null : value;
      else nextPatch[key] = value === 'all' ? null : value;
    }
    nextPatch.page = '1';
    applyParams(nextPatch);
  }

  function clearFilters() {
    applyParams({
      q: null,
      type: null,
      risk: null,
      status: null,
      date: null,
      page: '1',
    });
  }

  function handlePageChange(nextPage: number) {
    applyParams({ page: String(nextPage) });
  }

  function handleView(id: string) {
    const record = items.find((item) => item.id === id && !item.deleted) ?? null;
    setDetailRecord(record);
  }

  function handleCloseDetails() {
    setDetailRecord(null);
  }

  function handleReopen(id: string) {
    toast(toasts.reopened(id));
  }

  function handleCopy(id: string) {
    copyToClipboard(id);
    toast(toasts.copied(id));
  }

  function handleRequestDelete(id: string, title: string) {
    setPendingDelete({ id, title });
  }

  function handleConfirmDelete() {
    if (!pendingDelete) return;
    const { id } = pendingDelete;
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, deleted: true } : item)),
    );
    setPendingDelete(null);
    toast(deleteCopy.removedToast(id));
  }

  const hasActiveFilters =
    (filters.q ?? '') !== '' ||
    filters.type !== null ||
    filters.risk !== null ||
    filters.status !== null ||
    filters.date !== null;

  const showingFrom = total === 0 ? 0 : startIdx + 1;
  const showingTo = Math.min(total, safePage * DEFAULT_PAGE_SIZE);

  return (
    <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-gutter-lg pb-gutter-xl">
      <InvestigationHistoryHeader
        dateValue={filters.date ?? '30d'}
        onDateChange={(value) => {
          handleFilterChange({ date: value === 'all' ? null : value });
        }}
        onExportCsv={() => toast(toasts.exportCsv)}
        onExportJson={() => toast(toasts.exportJson)}
      />

      <InvestigationHistoryOverview records={activeItems} />

      <InvestigationHistoryFilters
        filters={filters}
        onChange={handleFilterChange}
        onReset={clearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      <p
        id="investigation-history-search-feedback"
        aria-live="polite"
        className="font-body text-body-sm text-on-surface-variant"
      >
        {total === 0
          ? filterCopy.feedback('0', String(activeItems.length))
          : filterCopy.feedback(`${showingFrom}–${showingTo}`, String(total))}
      </p>

      {activeItems.length === 0 ? (
        <InvestigationHistoryNoHistory />
      ) : total === 0 ? (
        <InvestigationHistoryNoMatches onClearFilters={clearFilters} />
      ) : (
        <>
          <InvestigationHistoryList
            records={pageItems}
            onView={handleView}
            onReopen={handleReopen}
            onCopy={handleCopy}
            onDelete={handleRequestDelete}
            openMenuId={openMenuId}
            onToggleMenu={setOpenMenuId}
          />

          <nav
            id="investigation-history-pagination"
            aria-label={paginationCopy.ariaLabel}
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md pt-gutter-xs"
          >
            <div className="flex items-center gap-gutter-md flex-wrap">
              <p
                id="investigation-history-pagination-summary"
                className="font-body text-body-sm text-on-surface-variant tabular-nums"
              >
                {paginationCopy.summary(showingFrom, showingTo, total)}
              </p>
              <div className="flex items-center gap-gutter-xs">
                <label
                  htmlFor="investigation-history-rows-per-page"
                  className="font-label text-label-sm text-on-surface-variant"
                >
                  {paginationCopy.rowsPerPageLabel}
                </label>
                <select
                  id="investigation-history-rows-per-page"
                  value={DEFAULT_PAGE_SIZE}
                  onChange={() => {
                    // Page size is fixed at 7 in the Stitch design; handler retained for interface.
                  }}
                  className="h-8 rounded border border-outline-strong bg-surface pl-2.5 pr-7 font-label text-label-sm text-on-surface transition-colors duration-state-change focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary max-sm:min-h-11"
                >
                  {PAGE_SIZE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-gutter-xs">
              <button
                id="investigation-history-prev-page-btn"
                type="button"
                onClick={() => handlePageChange(safePage - 1)}
                disabled={safePage <= 1}
                className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded border px-2.5 font-label text-label-sm tabular-nums transition-colors duration-state-change hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-40 max-sm:min-h-11"
              >
                <span className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{paginationCopy.previous}</span>
              </button>

              <div id="investigation-history-page-numbers" className="inline-flex items-center gap-gutter-xs">
                {Array.from({ length: totalPages }, (_, i) => {
                  const p = i + 1;
                  const active = p === safePage;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handlePageChange(p)}
                      aria-label={`Page ${p}`}
                      aria-current={active ? 'page' : undefined}
                      className={`w-8 min-h-[44px] rounded font-label text-label-sm tabular-nums transition-colors duration-state-change ${
                        active
                          ? 'bg-primary text-on-primary border border-primary'
                          : 'bg-surface text-on-surface border border-primary hover:bg-surface-elevated'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>

              <button
                id="investigation-history-next-page-btn"
                type="button"
                onClick={() => handlePageChange(safePage + 1)}
                disabled={safePage >= totalPages}
                className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded border px-2.5 font-label text-label-sm tabular-nums transition-colors duration-state-change hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-40 max-sm:min-h-11"
              >
                <span>{paginationCopy.next}</span>
                <span className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </nav>
        </>
      )}

      <InvestigationHistoryDetail
        open={detailRecord !== null}
        onClose={handleCloseDetails}
        record={detailRecord}
      />

      <InvestigationHistoryDeleteModal
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={handleConfirmDelete}
        pendingId={pendingDelete?.id ?? null}
        pendingTitle={pendingDelete?.title ?? ''}
      />
    </div>
  );
}

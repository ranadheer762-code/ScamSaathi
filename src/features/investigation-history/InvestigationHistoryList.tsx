import { Copy, Eye, ExternalLink, MoreHorizontal, Trash2 } from 'lucide-react';
import { InvestigationHistoryRiskBadge, InvestigationHistoryStatusBadge, InvestigationHistoryTypePill } from '@/features/investigation-history/InvestigationHistoryBadges';
import { investigationHistoryCopy } from '@/data/demoInvestigationHistory';
import type { InvestigationHistoryRecord } from '@/data/demoInvestigationHistory';
import { cn } from '@/lib/cn';

const { feed } = investigationHistoryCopy;

export interface InvestigationHistoryListProps {
  records: InvestigationHistoryRecord[];
  onView: (id: string) => void;
  onReopen: (id: string) => void;
  onCopy: (id: string) => void;
  onDelete: (id: string, title: string) => void;
  openMenuId: string | null;
  onToggleMenu: (id: string | null) => void;
}

const actionBase =
  'w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm text-left font-body text-body-sm text-on-surface hover:bg-surface-elevated transition-colors duration-150 min-h-[44px]';

/**
 * Investigation history table with per-row action menus.
 * Rows render as stacked cards below 640px via the mobileCard render prop.
 */
export function InvestigationHistoryList({
  records,
  onView,
  onReopen,
  onCopy,
  onDelete,
  openMenuId,
  onToggleMenu,
}: InvestigationHistoryListProps) {
  return (
    <section aria-label={feed.ariaLabel} className="flex flex-col">
      <div id="investigation-history-table-wrapper" className="hidden lg:block overflow-x-auto border-t border-b border-outline">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-outline bg-surface-elevated">
              <th
                scope="col"
                className="py-3 pl-gutter-sm pr-2 xl:pr-gutter-sm font-label text-label-sm text-on-surface-variant whitespace-nowrap"
              >
                {feed.caseIdHeader}
              </th>
              <th
                scope="col"
                className="py-3 px-2 xl:px-gutter-sm font-label text-label-sm text-on-surface-variant"
              >
                {feed.investigatedItemHeader}
              </th>
              <th
                scope="col"
                className="py-3 px-2 xl:px-gutter-sm font-label text-label-sm text-on-surface-variant whitespace-nowrap"
              >
                {feed.typeHeader}
              </th>
              <th
                scope="col"
                className="py-3 px-2 xl:px-gutter-sm font-label text-label-sm text-on-surface-variant whitespace-nowrap"
              >
                {feed.riskHeader}
              </th>
              <th
                scope="col"
                className="py-3 px-2 xl:px-gutter-sm font-label text-label-sm text-on-surface-variant whitespace-nowrap"
              >
                {feed.statusHeader}
              </th>
              <th
                scope="col"
                className="py-3 px-2 xl:px-gutter-sm font-label text-label-sm text-on-surface-variant whitespace-nowrap"
              >
                {feed.dateHeader}
              </th>
              <th
                scope="col"
                className="py-3 pl-2 xl:pl-gutter-sm pr-gutter-sm font-label text-label-sm text-on-surface-variant text-right whitespace-nowrap"
              >
                {feed.actionHeader}
              </th>
            </tr>
          </thead>
          <tbody id="investigation-history-tbody" className="divide-y divide-outline-subtle bg-surface">
            {records.map((record) => (
              <tr
                key={record.id}
                className="group hover:bg-surface-elevated/70 transition-colors duration-150"
              >
                <td className="py-4 pl-gutter-sm pr-2 xl:pr-gutter-sm font-mono text-mono-sm font-medium text-on-surface whitespace-nowrap align-middle break-all">
                  {record.id}
                </td>
                <td className="py-4 px-2 xl:px-gutter-sm align-middle">
                  <div className="flex flex-col gap-1 min-w-0 max-w-[210px] xl:max-w-[250px] 2xl:max-w-[360px]">
                    <button
                      type="button"
                      data-action="view"
                      data-id={record.id}
                      onClick={() => onView(record.id)}
                      className="text-left font-body text-body-md font-medium leading-snug text-on-surface hover:underline focus-visible:outline-none focus-visible:underline line-clamp-2 min-h-[44px]"
                      aria-label={`${feed.viewAriaPrefix}${record.id}`}
                    >
                      {record.title}
                    </button>
                    <span
                      className="font-mono text-mono-sm text-on-surface-variant truncate break-all"
                      title={record.artifact}
                    >
                      {record.artifact}
                    </span>
                  </div>
                </td>
                <td className="py-4 px-2 xl:px-gutter-sm align-middle">
                  <InvestigationHistoryTypePill type={record.type} />
                </td>
                <td className="py-4 px-2 xl:px-gutter-sm align-middle">
                  <InvestigationHistoryRiskBadge risk={record.risk} />
                </td>
                <td className="py-4 px-2 xl:px-gutter-sm align-middle">
                  <InvestigationHistoryStatusBadge status={record.status} />
                </td>
                <td
                  className="py-4 px-2 xl:px-gutter-sm font-body text-body-sm text-on-surface-variant whitespace-nowrap tabular-nums align-middle"
                  title={record.dateLabel}
                >
                  {record.dateLabel}
                </td>
                <td className="py-4 pl-2 xl:pl-gutter-sm pr-gutter-sm text-right align-middle">
                  <RowActionMenu
                    record={record}
                    open={openMenuId === record.id}
                    onToggle={() => onToggleMenu(openMenuId === record.id ? null : record.id)}
                    onView={() => onView(record.id)}
                    onReopen={() => onReopen(record.id)}
                    onCopy={() => onCopy(record.id)}
                    onDelete={() => onDelete(record.id, record.title)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked cards (shown below 640px) */}
      <div className="flex flex-col gap-gutter-md lg:hidden">
        {records.map((record) => (
          <MobileRecordCard
            key={record.id}
            record={record}
            open={openMenuId === record.id}
            onToggle={() => onToggleMenu(openMenuId === record.id ? null : record.id)}
            onView={() => onView(record.id)}
            onReopen={() => onReopen(record.id)}
            onCopy={() => onCopy(record.id)}
            onDelete={() => onDelete(record.id, record.title)}
          />
        ))}
      </div>
    </section>
  );
}

interface RowActionMenuProps {
  record: InvestigationHistoryRecord;
  open: boolean;
  onToggle: () => void;
  onView: () => void;
  onReopen: () => void;
  onCopy: () => void;
  onDelete: () => void;
}

function RowActionMenu({
  record,
  open,
  onToggle,
  onView,
  onReopen,
  onCopy,
  onDelete,
}: RowActionMenuProps) {
  return (
    <div
      className="relative inline-block text-left"
      data-row-menu={record.id}
    >
      <button
        type="button"
        aria-label={`${feed.rowMenuAriaPrefix}${record.id}`}
        aria-haspopup="menu"
        aria-expanded={open}
        className="row-menu-trigger inline-flex items-center justify-center w-8 h-8 rounded bg-surface border border-outline text-on-surface-variant hover:text-on-surface hover:bg-surface-elevated hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150"
        onClick={onToggle}
      >
        <MoreHorizontal className="w-4 h-4" aria-hidden="true" />
      </button>
      <div
        className={cn(
          'row-menu-dropdown animate-popover absolute right-0 mt-1 w-48 bg-surface border border-outline rounded-md shadow-sm z-30 py-gutter-xs',
          open ? '' : 'hidden',
        )}
        hidden={!open}
        role="menu"
      >
        <button
          type="button"
          data-action="view"
          data-id={record.id}
          onClick={onView}
          className={actionBase}
          role="menuitem"
        >
          <Eye className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
          <span>{feed.viewLabel}</span>
        </button>
        <button
          type="button"
          data-action="reopen"
          data-id={record.id}
          onClick={onReopen}
          className={actionBase}
          role="menuitem"
        >
          <ExternalLink className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
          <span>{feed.reopenLabel}</span>
        </button>
        <button
          type="button"
          data-action="copy"
          data-id={record.id}
          onClick={onCopy}
          className={actionBase}
          role="menuitem"
        >
          <Copy className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
          <span>{feed.copyLabel}</span>
        </button>
        <div className="my-1 border-t border-outline-subtle" />
        <button
          type="button"
          data-action="delete"
          data-id={record.id}
          onClick={onDelete}
          className={actionBase}
          role="menuitem"
        >
          <Trash2 className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
          <span>{feed.deleteLabel}</span>
        </button>
      </div>
    </div>
  );
}

interface MobileRecordCardProps {
  record: InvestigationHistoryRecord;
  open: boolean;
  onToggle: () => void;
  onView: () => void;
  onReopen: () => void;
  onCopy: () => void;
  onDelete: () => void;
}

function MobileRecordCard({
  record,
  open,
  onToggle,
  onView,
  onReopen,
  onCopy,
  onDelete,
}: MobileRecordCardProps) {
  return (
    <div className="rounded-md border border-outline bg-surface p-gutter-lg flex flex-col gap-gutter-md">
      <div className="flex justify-between items-start gap-gutter-md">
        <div className="flex flex-col gap-1 min-w-0">
          <button
            type="button"
            data-action="view"
            data-id={record.id}
            onClick={onView}
            className="text-left font-body text-body-md font-medium leading-snug text-on-surface hover:underline focus-visible:outline-none focus-visible:underline line-clamp-2 min-h-[44px]"
            aria-label={`${feed.viewAriaPrefix}${record.id}`}
          >
            {record.title}
          </button>
          <span
            className="font-mono text-mono-sm text-on-surface-variant truncate break-all"
            title={record.artifact}
          >
            {record.artifact}
          </span>
        </div>
        <button
          type="button"
          aria-label={`${feed.rowMenuAriaPrefix}${record.id}`}
          aria-haspopup="menu"
          aria-expanded={open}
          className="row-menu-trigger inline-flex items-center justify-center w-8 h-8 rounded bg-surface border border-outline text-on-surface-variant hover:text-on-surface hover:bg-surface-elevated hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150"
          onClick={onToggle}
        >
          <MoreHorizontal className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-gutter-md gap-y-gutter-sm text-sm">
        <div className="flex flex-col items-start gap-1">
          <p className="font-label text-label-xs text-on-surface-variant">
            {feed.typeHeader}
          </p>
          <InvestigationHistoryTypePill type={record.type} />
        </div>
        <div className="flex flex-col items-start gap-1">
          <p className="font-label text-label-xs text-on-surface-variant">
            {feed.riskHeader}
          </p>
          <InvestigationHistoryRiskBadge risk={record.risk} />
        </div>
        <div className="flex flex-col items-start gap-1">
          <p className="font-label text-label-xs text-on-surface-variant">
            {feed.statusHeader}
          </p>
          <InvestigationHistoryStatusBadge status={record.status} />
        </div>
        <div className="flex flex-col items-start gap-1">
          <p className="font-label text-label-xs text-on-surface-variant">
            {feed.dateHeader}
          </p>
          <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
            {record.dateLabel}
          </span>
        </div>
      </div>
      <div
        className={cn(
          'row-menu-dropdown animate-popover absolute right-0 mt-1 w-48 bg-surface border border-outline rounded-md shadow-sm z-30 py-gutter-xs',
          open ? '' : 'hidden',
        )}
        hidden={!open}
        role="menu"
      >
        <button
          type="button"
          data-action="view"
          data-id={record.id}
          onClick={onView}
          className={actionBase}
          role="menuitem"
        >
          <Eye className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
          <span>{feed.viewLabel}</span>
        </button>
        <button
          type="button"
          data-action="reopen"
          data-id={record.id}
          onClick={onReopen}
          className={actionBase}
          role="menuitem"
        >
          <ExternalLink className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
          <span>{feed.reopenLabel}</span>
        </button>
        <button
          type="button"
          data-action="copy"
          data-id={record.id}
          onClick={onCopy}
          className={actionBase}
          role="menuitem"
        >
          <Copy className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
          <span>{feed.copyLabel}</span>
        </button>
        <div className="my-1 border-t border-outline-subtle" />
        <button
          type="button"
          data-action="delete"
          data-id={record.id}
          onClick={onDelete}
          className={actionBase}
          role="menuitem"
        >
          <Trash2 className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
          <span>{feed.deleteLabel}</span>
        </button>
      </div>
    </div>
  );
}

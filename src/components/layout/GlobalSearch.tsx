import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { FileText, Search, SearchX, Shield, Users, X, type LucideIcon } from 'lucide-react';
import { searchDemoRecords, type DemoSearchCategory } from '@/lib/demoSearch';

const categoryIcons: Record<DemoSearchCategory, LucideIcon> = {
  Investigations: FileText,
  'Threat intelligence': Shield,
  'Community reports': Users,
};

interface PanelPosition {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
}

const RESULT_SELECTOR = '[data-search-result]';

/**
 * Global search for the shell.
 * Uses local synthetic demo records only; no live threat intelligence or backend calls occur.
 */
export function GlobalSearch() {
  const panelId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  /** Prevents Escape-to-input focus from immediately reopening the results panel. */
  const ignoreFocusOpenRef = useRef(false);

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<PanelPosition | null>(null);

  const groups = useMemo(() => searchDemoRecords(query), [query]);
  const hasResults = groups.length > 0;

  const updatePosition = useCallback(() => {
    const trigger = containerRef.current;
    const panel = panelRef.current;
    if (!trigger || !panel) return;

    const triggerRect = trigger.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect();
    const padding = 8;
    const gap = 8;

    const width = Math.min(Math.max(triggerRect.width, 320), window.innerWidth - padding * 2);
    const left = Math.min(
      Math.max(triggerRect.left, padding),
      Math.max(padding, window.innerWidth - width - padding),
    );

    let top = triggerRect.bottom + gap;
    if (
      top + panelRect.height > window.innerHeight - padding &&
      triggerRect.top - gap - panelRect.height >= padding
    ) {
      top = triggerRect.top - gap - panelRect.height;
    }

    const maxHeight = Math.max(160, window.innerHeight - top - padding);
    setPosition({ top, left, width, maxHeight });
  }, []);

  useLayoutEffect(() => {
    if (open) updatePosition();
  }, [open, updatePosition, groups]);

  // Open/close behavior while the panel is visible.
  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node | null;
      if (!target) return;
      if (containerRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      setOpen(false);
    }

    function handleViewportChange() {
      updatePosition();
    }

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, true);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, true);
    };
  }, [open, updatePosition]);

  // Keyboard shortcut: Ctrl+K or Cmd+K focuses the search field when it is visible (sm and up).
  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.altKey) return;
      if (event.key.toLowerCase() !== 'k') return;
      if (typeof window.matchMedia !== 'function' || !window.matchMedia('(min-width: 640px)').matches) {
        return;
      }

      const input = inputRef.current;
      if (!input) return;

      event.preventDefault();
      input.focus();
      input.select();
      setOpen(true);
    }

    document.addEventListener('keydown', handleShortcut);
    return () => document.removeEventListener('keydown', handleShortcut);
  }, []);

  function closeAndReset() {
    setOpen(false);
    setQuery('');
  }

  function handleInputKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      if (open) {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
      } else {
        event.currentTarget.blur();
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) setOpen(true);
      window.requestAnimationFrame(() => {
        panelRef.current?.querySelector<HTMLElement>(RESULT_SELECTOR)?.focus();
      });
    }
  }

  function handlePanelKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      ignoreFocusOpenRef.current = true;
      setOpen(false);
      inputRef.current?.focus();
      return;
    }

    const panel = panelRef.current;
    if (!panel) return;
    const results = Array.from(panel.querySelectorAll<HTMLElement>(RESULT_SELECTOR));
    if (results.length === 0) return;

    const currentIndex = results.indexOf(document.activeElement as HTMLElement);
    let nextIndex: number | null = null;

    if (event.key === 'ArrowDown') {
      nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % results.length;
    } else if (event.key === 'ArrowUp') {
      nextIndex = currentIndex <= 0 ? results.length - 1 : currentIndex - 1;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = results.length - 1;
    } else if (event.key === 'Tab') {
      if (event.shiftKey) {
        if (currentIndex <= 0) {
          event.preventDefault();
          inputRef.current?.focus();
          return;
        }
        nextIndex = currentIndex - 1;
      } else if (currentIndex === results.length - 1 || currentIndex < 0) {
        event.preventDefault();
        setOpen(false);
        inputRef.current?.focus();
        return;
      } else {
        nextIndex = currentIndex + 1;
      }
    }

    if (nextIndex !== null) {
      event.preventDefault();
      results[nextIndex]?.focus();
    }
  }

  return (
    <>
      <div
        ref={containerRef}
        className="relative hidden w-full max-w-md items-center sm:flex"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-gutter-md flex items-center text-on-surface-variant"
        >
          <Search className="h-4 w-4" />
        </span>

        <input
          ref={inputRef}
          id="global-search"
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            if (ignoreFocusOpenRef.current) {
              ignoreFocusOpenRef.current = false;
              return;
            }
            setOpen(true);
          }}
          onClick={() => setOpen(true)}
          onKeyDown={handleInputKeyDown}
          placeholder="Search domain, phone, message hash, or case ID..."
          aria-label="Search synthetic demo cases, indicators, and community reports"
          aria-controls={open ? panelId : undefined}
          aria-keyshortcuts="Control+K Meta+K"
          autoComplete="off"
          spellCheck={false}
          className="w-full appearance-none rounded border border-outline bg-surface-elevated py-1.5 pl-9 pr-12 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant transition-colors duration-state-change focus:border-primary focus:bg-surface focus:outline-none focus:ring-1 focus:ring-primary"
        />

        <div className="absolute right-gutter-sm flex items-center">
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery('');
                setOpen(true);
                inputRef.current?.focus();
              }}
              className="inline-flex h-6 w-6 items-center justify-center rounded text-on-surface-variant transition-colors duration-state-change hover:bg-surface-elevated hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : (
            <span
              aria-hidden="true"
              className="pointer-events-none rounded-sm border border-outline bg-surface px-1.5 py-0.5 font-mono text-mono-sm text-on-surface-variant"
            >
              ⌘K
            </span>
          )}
        </div>
      </div>

      {open
        ? createPortal(
            <div
              ref={panelRef}
              id={panelId}
              role="dialog"
              aria-label="Search results (synthetic demo data)"
              onKeyDown={handlePanelKeyDown}
              style={
                position
                  ? {
                      top: position.top,
                      left: position.left,
                      width: position.width,
                      maxHeight: position.maxHeight,
                    }
                  : { top: 0, left: 0, visibility: 'hidden' }
              }
              className="animate-popover fixed z-50 flex flex-col overflow-hidden rounded-md border border-outline bg-surface shadow-sm"
            >
              <div className="flex shrink-0 items-center justify-between gap-gutter-sm border-b border-outline px-gutter-md py-gutter-sm">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Search
                </span>
                <span className="font-label text-label-sm text-on-surface-variant">
                  Synthetic demo data
                </span>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto">
                {hasResults ? (
                  <div className="py-gutter-xs">
                    {groups.map((group) => {
                      const GroupIcon = categoryIcons[group.category];
                      return (
                        <div key={group.category} role="group" aria-label={group.category}>
                          <div className="flex items-center gap-gutter-xs px-gutter-md pb-1 pt-gutter-sm font-label text-label-sm text-on-surface-variant">
                            <GroupIcon className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{group.category}</span>
                          </div>
                          <ul>
                            {group.items.map((record) => (
                              <li key={record.id}>
                                <Link
                                  to={record.href}
                                  data-search-result
                                  onClick={closeAndReset}
                                  className="flex flex-col gap-0.5 px-gutter-md py-gutter-sm transition-colors duration-state-change hover:bg-surface-elevated focus-visible:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                                >
                                  <span className="font-label text-label-lg text-on-surface">
                                    {record.title}
                                  </span>
                                  <span className="font-body text-body-sm text-on-surface-variant">
                                    {record.detail}
                                  </span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-gutter-xs px-gutter-lg py-8 text-center">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-outline bg-surface-elevated text-on-surface-variant">
                      <SearchX className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="font-title text-title-sm text-on-surface">No demo matches</p>
                    <p className="max-w-xs font-body text-body-sm text-on-surface-variant">
                      No synthetic demo records match “{query}”. Try a case ID, keyword, or
                      domain. Live search is not connected.
                    </p>
                  </div>
                )}
              </div>

              <div className="shrink-0 border-t border-outline-subtle px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface-variant">
                Local synthetic demo records only. Not live threat intelligence.
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

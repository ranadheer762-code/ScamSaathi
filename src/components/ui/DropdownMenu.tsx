import React, {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { createPortal } from 'react-dom';
import type { LucideProps } from 'lucide-react';
import { cn } from '@/lib/cn';

interface MenuItem {
  id: string;
  label: ReactNode;
  icon?: React.ComponentType<LucideProps> | ReactNode;
  href?: string;
  onSelect?: () => void;
  disabled?: boolean;
  separatorBefore?: boolean;
}

interface TriggerElementProps {
  ref?: Ref<HTMLButtonElement>;
  onClick?: (event: ReactMouseEvent<HTMLButtonElement>) => void;
  'aria-haspopup'?: 'dialog';
  'aria-expanded'?: boolean;
  'aria-controls'?: string;
}

function renderMenuIcon(icon?: MenuItem['icon']): ReactNode {
  if (icon === null || icon === undefined) return null;
  // Icons may be passed as a React element (already instantiated).
  if (isValidElement(icon)) {
    return (
      <span className="inline-flex shrink-0 items-center" aria-hidden="true">
        {icon}
      </span>
    );
  }
  // Component types include plain functions and forwardRef/memo objects (e.g. lucide-react icons).
  if (
    typeof icon === 'function' ||
    (typeof icon === 'object' && '$$typeof' in icon)
  ) {
    const IconComponent = icon as React.ComponentType<LucideProps>;
    return <IconComponent className="h-4 w-4 shrink-0" aria-hidden="true" />;
  }
  return <span className="shrink-0">{icon as ReactNode}</span>;
}

export interface DropdownMenuProps {
  align?: 'start' | 'end';
  ariaLabel: string;
  trigger: ReactNode;
  header?: ReactNode;
  items: MenuItem[];
  className?: string;
}

export function DropdownMenu({
  align = 'end',
  ariaLabel,
  trigger,
  header,
  items,
  className,
}: DropdownMenuProps) {
  const panelId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number; minWidth: number } | null>(
    null,
  );

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    const panel = panelRef.current;
    if (!trigger || !panel) return;

    const triggerRect = trigger.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect();
    const padding = 8;

    const minWidth = Math.max(triggerRect.width, 220);
    // The rendered panel has its own width class (e.g. w-64); clamp against the
    // actual rendered width so the menu never spills past the viewport edge.
    const panelWidth = Math.max(minWidth, panelRect.width);
    let left = align === 'end' ? triggerRect.right - panelWidth : triggerRect.left;
    left = Math.min(
      Math.max(left, padding),
      Math.max(padding, window.innerWidth - panelWidth - padding),
    );

    let top = triggerRect.bottom + 8;
    if (top + panelRect.height > window.innerHeight - padding) {
      top = triggerRect.top - panelRect.height - 8;
    }
    top = Math.max(padding, top);

    setPosition({ top, left, minWidth });
  }, [align]);

  useLayoutEffect(() => {
    if (open) updatePosition();
  }, [open, updatePosition]);

  const triggerElement = isValidElement(trigger)
    ? (trigger as ReactElement<TriggerElementProps>)
    : null;
  const triggerOriginalRef = triggerElement?.props.ref;
  const mergedTriggerRef = useCallback(
    (node: HTMLButtonElement | null) => {
      triggerRef.current = node;
      if (typeof triggerOriginalRef === 'function') {
        triggerOriginalRef(node);
      } else if (triggerOriginalRef && typeof triggerOriginalRef === 'object') {
        (triggerOriginalRef as { current: HTMLButtonElement | null }).current = node;
      }
    },
    [triggerOriginalRef],
  );

  useEffect(() => {
    if (!open) return;

    const frame = window.requestAnimationFrame(() => {
      panelRef.current?.focus({ preventScroll: true });
    });

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node | null;
      if (!target) return;
      if (panelRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      close();
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [open, close]);

  function handleMenuKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }

    if (event.key === 'Tab') {
      close();
      return;
    }

    const panel = panelRef.current;
    if (!panel) return;
    const menuItems = Array.from(
      panel.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])'),
    );
    if (menuItems.length === 0) return;
    const currentIndex = menuItems.indexOf(document.activeElement as HTMLElement);
    let nextIndex: number | null = null;

    if (event.key === 'ArrowDown') {
      nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % menuItems.length;
    } else if (event.key === 'ArrowUp') {
      nextIndex = currentIndex <= 0 ? menuItems.length - 1 : currentIndex - 1;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = menuItems.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      menuItems[nextIndex]?.focus();
    }
  }

  return (
    <>
      {triggerElement ? (
        cloneElement(triggerElement, {
          ref: mergedTriggerRef,
          'aria-haspopup': 'dialog',
          'aria-expanded': open,
          'aria-controls': open ? panelId : undefined,
          onClick: (event: ReactMouseEvent<HTMLButtonElement>) => {
            triggerElement.props.onClick?.(event);
            setOpen((current) => !current);
          },
        })
      ) : (
        <button
          ref={triggerRef}
          type="button"
          aria-label={ariaLabel}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          onClick={() => setOpen((current) => !current)}
          className="flex items-center justify-center rounded-lg p-1 transition-colors duration-state-change hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary max-lg:min-h-11 max-lg:min-w-11"
        >
          {trigger}
        </button>
      )}

      {open ? (
        createPortal(
          <div
            ref={panelRef}
            id={panelId}
            role="dialog"
            aria-label={ariaLabel}
            tabIndex={-1}
            onKeyDown={handleMenuKeyDown}
            style={
              position
                ? { top: position.top, left: position.left, minWidth: position.minWidth }
                : { top: 0, left: 0, visibility: 'hidden' }
            }
            className={cn(
              'animate-popover fixed z-50 flex w-64 flex-col overflow-hidden rounded-lg border border-outline bg-surface-card shadow-lg focus:outline-none',
              className,
            )}
          >
            {header ? (
              <div className="flex flex-col gap-0.5 px-gutter-lg py-gutter-md">
                {header}
              </div>
            ) : null}

            <ul
              className="min-h-0 flex-1 divide-y divide-outline-subtle overflow-y-auto"
              role="menu"
            >
              {items.map((item, index) => {
                if (item.separatorBefore) {
                  return (
                    <React.Fragment key={`sep-${index}`}>
                      <li key={`sep-item-${index}`} className="px-gutter-md py-1">
                        <div className="border-t border-outline-subtle" aria-hidden="true" />
                      </li>
                      {item.href ? (
                        <li key={`item-${index}`}>
                          <a
                            href={item.href}
                            onClick={close}
                            role="menuitem"
                            className="flex items-center gap-gutter-sm px-gutter-lg py-gutter-md text-on-surface transition-colors duration-state-change hover:bg-surface-elevated focus-visible:bg-surface-elevated focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary max-lg:min-h-11"
                          >
                            {renderMenuIcon(item.icon)}
                            <span className="font-body text-body-sm">{item.label}</span>
                          </a>
                        </li>
                      ) : (
                        <li key={`item-${index}`}>
                          <button
                            onClick={() => {
                              item.onSelect?.();
                              close();
                            }}
                            role="menuitem"
                            disabled={item.disabled}
                            className={cn(
                              'flex w-full items-center gap-gutter-sm px-gutter-lg py-gutter-md text-left text-on-surface transition-colors duration-state-change hover:bg-surface-elevated focus-visible:bg-surface-elevated focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary max-lg:min-h-11',
                              item.disabled && 'cursor-not-allowed opacity-50',
                            )}
                          >
                            {renderMenuIcon(item.icon)}
                            <span className="font-body text-body-sm">{item.label}</span>
                          </button>
                        </li>
                      )}
                    </React.Fragment>
                  );
                }
                return item.href ? (
                  <li key={`item-${index}`}>
                    <a
                      href={item.href}
                      onClick={close}
                      role="menuitem"
                      className="flex items-center gap-gutter-sm px-gutter-lg py-gutter-md text-on-surface transition-colors duration-state-change hover:bg-surface-elevated focus-visible:bg-surface-elevated focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary max-lg:min-h-11"
                    >
                      {renderMenuIcon(item.icon)}
                      <span className="font-body text-body-sm">{item.label}</span>
                    </a>
                  </li>
                ) : (
                  <li key={`item-${index}`}>
                    <button
                      onClick={() => {
                        item.onSelect?.();
                        close();
                      }}
                      role="menuitem"
                      disabled={item.disabled}
                      className={cn(
                        'flex w-full items-center gap-gutter-sm px-gutter-lg py-gutter-md text-left text-on-surface transition-colors duration-state-change hover:bg-surface-elevated focus-visible:bg-surface-elevated focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary max-lg:min-h-11',
                        item.disabled && 'cursor-not-allowed opacity-50',
                      )}
                    >
                      {renderMenuIcon(item.icon)}
                      <span className="font-body text-body-sm">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>,
          document.body,
        )
      )
      : null}
    </>
  );
}

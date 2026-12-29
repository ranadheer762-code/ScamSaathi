import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface TabItem {
  id: string;
  label: ReactNode;
  icon?: LucideIcon;
  disabled?: boolean;
  content?: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  variant?: 'segmented' | 'pills';
  ariaLabel: string;
  className?: string;
  listClassName?: string;
  panelClassName?: string;
}

const base =
  'whitespace-nowrap rounded font-label transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50';

const variants = {
  segmented: {
    active: 'border-transparent bg-primary text-on-primary shadow-sm',
    inactive:
      'border border-outline bg-transparent text-on-surface-variant hover:bg-surface-elevated hover:text-on-surface',
    size: 'inline-flex h-10 items-center justify-center gap-gutter-sm px-gutter-md text-label-md',
    list: 'flex flex-wrap items-center gap-gutter-sm',
  },
  pills: {
    active: 'border-transparent bg-primary text-on-primary shadow-sm',
    inactive:
      'border border-outline-strong bg-transparent text-on-surface-variant hover:bg-surface-elevated hover:text-on-surface',
    size: 'inline-flex items-center justify-center px-3 py-1.5 text-label-sm',
    list: 'flex flex-wrap items-center gap-1.5',
  },
} as const;

export function Tabs({
  items,
  value,
  defaultValue,
  onValueChange,
  variant = 'segmented',
  ariaLabel,
  className,
  listClassName,
  panelClassName,
}: TabsProps) {
  const baseId = useId();
  const [internalValue, setInternalValue] = useState(defaultValue ?? items[0]?.id ?? '');
  const activeValue = value ?? internalValue;
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const styles = variants[variant];
  const hasPanels = items.some((item) => item.content !== undefined);

  function selectTab(nextId: string) {
    if (value === undefined) setInternalValue(nextId);
    onValueChange?.(nextId);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();

    const enabled = items
      .map((item, itemIndex) => (item.disabled ? -1 : itemIndex))
      .filter((itemIndex) => itemIndex !== -1);
    if (enabled.length === 0) return;

    const currentPosition = enabled.indexOf(index);
    let nextPosition = currentPosition;

    if (event.key === 'ArrowRight') nextPosition = (currentPosition + 1) % enabled.length;
    else if (event.key === 'ArrowLeft') nextPosition = (currentPosition - 1 + enabled.length) % enabled.length;
    else if (event.key === 'Home') nextPosition = 0;
    else if (event.key === 'End') nextPosition = enabled.length - 1;

    const nextIndex = enabled[nextPosition];
    if (nextIndex === undefined) return;
    selectTab(items[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <div className={className}>
      <div role="tablist" aria-label={ariaLabel} className={cn(styles.list, listClassName)}>
        {items.map((item, index) => {
          const isActive = item.id === activeValue;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              id={`${baseId}-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={item.content !== undefined ? `${baseId}-panel-${item.id}` : undefined}
              tabIndex={isActive ? 0 : -1}
              disabled={item.disabled}
              onClick={() => selectTab(item.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(base, styles.size, isActive ? styles.active : styles.inactive)}
            >
              {Icon ? <Icon className="h-4 w-4 shrink-0" aria-hidden="true" /> : null}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {hasPanels ? (
        <div className="mt-gutter-md">
          {items.map((item) =>
            item.content !== undefined ? (
              <div
                key={item.id}
                id={`${baseId}-panel-${item.id}`}
                role="tabpanel"
                aria-labelledby={`${baseId}-tab-${item.id}`}
                tabIndex={0}
                hidden={item.id !== activeValue}
                className={cn('focus-visible:outline-none', panelClassName)}
              >
                {item.content}
              </div>
            ) : null,
          )}
        </div>
      ) : null}
    </div>
  );
}

import { type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface StateSwitcherOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
}

export interface StateSwitcherProps {
  options: StateSwitcherOption[];
  value: string;
  onChange: (next: string) => void;
  label?: ReactNode;
  ariaLabel?: string;
  className?: string;
}

/**
 * Design-reference testing control from the Stitch exports.
 * It only changes the preview state of a screen. It is not production navigation.
 */
export function StateSwitcher({
  options,
  value,
  onChange,
  label,
  ariaLabel,
  className,
}: StateSwitcherProps) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn('flex flex-wrap items-center gap-1.5', className)}
    >
      {label ? (
        <span className="mr-0.5 font-label text-label-sm text-on-surface-variant">{label}</span>
      ) : null}

      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            title={typeof option.description === 'string' ? option.description : undefined}
            onClick={() => onChange(option.value)}
            className={cn(
              'shrink-0 whitespace-nowrap rounded border px-2 py-1 font-label text-label-sm transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary max-sm:min-h-11',
              isActive
                ? 'border-primary bg-primary text-on-primary'
                : 'border-outline bg-surface text-on-surface-variant hover:bg-surface-elevated hover:text-on-surface',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

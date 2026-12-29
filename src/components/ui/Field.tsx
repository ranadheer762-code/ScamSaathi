import type { ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { cn } from '@/lib/cn';

export function describedBy(id: string, error?: string, hint?: ReactNode): string | undefined {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

interface FieldProps {
  id: string;
  label?: ReactNode;
  labelAccessory?: ReactNode;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  footer?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Field({
  id,
  label,
  labelAccessory,
  hint,
  error,
  required,
  footer,
  className,
  children,
}: FieldProps) {
  const labelContent = label ? (
    <>
      {label}
      {required ? (
        <span className="ml-0.5 text-on-surface-variant" aria-hidden="true">
          *
        </span>
      ) : null}
    </>
  ) : null;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {labelAccessory ? (
        <div className="flex items-center justify-between gap-2">
          {label ? (
            <label htmlFor={id} className="font-label text-label-sm text-on-surface">
              {labelContent}
            </label>
          ) : (
            <span />
          )}
          {labelAccessory}
        </div>
      ) : label ? (
        <label htmlFor={id} className="font-label text-label-sm text-on-surface">
          {labelContent}
        </label>
      ) : null}

      {children}

      {footer}

      {error ? (
        <p
          id={`${id}-error`}
          className="flex items-start gap-1.5 font-body text-body-sm text-on-surface"
        >
          <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="font-body text-body-sm text-on-surface-variant">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

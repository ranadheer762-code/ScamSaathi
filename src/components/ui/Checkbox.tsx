import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { cn } from '@/lib/cn';

type NativeProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children'>;

export interface CheckboxProps extends NativeProps {
  label: ReactNode;
  description?: ReactNode;
  error?: string;
  variant?: 'inline' | 'boxed';
  align?: 'center' | 'start';
  containerClassName?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  {
    id,
    label,
    description,
    error,
    variant = 'inline',
    align = 'center',
    containerClassName,
    className,
    disabled,
    'aria-describedby': ariaDescribedBy,
    ...rest
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const describedById = error
    ? `${inputId}-error`
    : description
      ? `${inputId}-description`
      : ariaDescribedBy;

  const hasDescription = Boolean(description);
  const topAligned = hasDescription || align === 'start';

  return (
    <div className={cn('flex flex-col gap-1', containerClassName)}>
      <label
        htmlFor={inputId}
        className={cn(
          'flex cursor-pointer gap-2.5 font-body text-body-sm text-on-surface max-sm:min-h-11',
          topAligned ? 'items-start' : 'items-center',
          variant === 'boxed'
            ? 'w-full rounded-lg border border-outline bg-surface-card p-3'
            : '',
          disabled && 'cursor-not-allowed opacity-50',
        )}
      >
        <input
          ref={ref}
          id={inputId}
          type="checkbox"
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedById}
          className={cn(
            'h-4 w-4 shrink-0 rounded border border-outline-strong text-primary focus:ring-primary disabled:cursor-not-allowed',
            topAligned && 'mt-0.5',
            className,
          )}
          {...rest}
        />
        <span className="flex flex-col gap-0.5">
          <span className="font-label text-label-sm font-medium text-on-surface">{label}</span>
          {description ? (
            <span id={`${inputId}-description`} className="font-body text-body-sm text-on-surface-variant">
              {description}
            </span>
          ) : null}
        </span>
      </label>

      {error ? (
        <p
          id={`${inputId}-error`}
          className="flex items-start gap-1.5 font-body text-body-sm text-on-surface"
        >
          <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
});

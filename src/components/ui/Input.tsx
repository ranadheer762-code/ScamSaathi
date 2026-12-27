import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Field, describedBy } from '@/components/ui/Field';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: ReactNode;
  /** Content aligned to the right of the label row, e.g. a password strength label. */
  labelAccessory?: ReactNode;
  hint?: ReactNode;
  error?: string;
  /** Rendered between the input and its error/hint, e.g. password requirements. */
  footer?: ReactNode;
  leadingIcon?: LucideIcon;
  /** Content placed inside the field on the right, e.g. a password toggle. */
  endAdornment?: ReactNode;
  inputSize?: 'sm' | 'md';
  font?: 'body' | 'mono';
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    id,
    label,
    labelAccessory,
    hint,
    error,
    footer,
    leadingIcon: LeadingIcon,
    endAdornment,
    inputSize = 'md',
    font = 'body',
    containerClassName,
    className,
    required,
    disabled,
    type = 'text',
    'aria-describedby': ariaDescribedBy,
    ...rest
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const padding = LeadingIcon
    ? endAdornment
      ? 'pl-9 pr-12'
      : 'pl-9 pr-3'
    : endAdornment
      ? 'pl-3 pr-12'
      : 'px-3';

  const sizeClass = inputSize === 'sm' ? 'h-9' : 'h-10';

  return (
    <Field
      id={inputId}
      label={label}
      labelAccessory={labelAccessory}
      hint={hint}
      error={error}
      required={required}
      footer={footer}
      className={containerClassName}
    >
      <div className="relative">
        {LeadingIcon ? (
          <span className="pointer-events-none absolute left-3 top-1/2 flex -translate-y-1/2 items-center text-on-surface-variant">
            <LeadingIcon className="h-4 w-4" aria-hidden="true" />
          </span>
        ) : null}

        <input
          ref={ref}
          id={inputId}
          type={type}
          required={required}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={ariaDescribedBy ?? describedBy(inputId, error, hint)}
          className={cn(
            'w-full rounded border border-outline-strong bg-surface text-on-surface placeholder-on-surface-variant transition-colors duration-state-change focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:cursor-not-allowed disabled:bg-surface-elevated disabled:opacity-60 aria-[invalid=true]:border-primary',
            sizeClass,
            padding,
            font === 'mono' ? 'font-mono text-mono-sm' : 'font-body text-body-sm',
            className,
          )}
          {...rest}
        />

        {endAdornment ? (
          <div className="absolute right-1 top-1/2 flex -translate-y-1/2 items-center">
            {endAdornment}
          </div>
        ) : null}
      </div>
    </Field>
  );
});

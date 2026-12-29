import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Field, describedBy } from '@/components/ui/Field';

export interface PasswordInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  label?: ReactNode;
  labelAccessory?: ReactNode;
  hint?: ReactNode;
  error?: string;
  footer?: ReactNode;
  inputSize?: 'sm' | 'md';
  containerClassName?: string;
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput(
    {
      id,
      label,
      labelAccessory,
      hint,
      error,
      footer,
      inputSize = 'md',
      containerClassName,
      className,
      required,
      disabled,
      'aria-describedby': ariaDescribedBy,
      ...rest
    },
    ref,
  ) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const [show, setShow] = useState(false);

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
          <input
            ref={ref}
            id={inputId}
            type={show ? 'text' : 'password'}
            required={required}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={ariaDescribedBy ?? describedBy(inputId, error, hint)}
            className={cn(
              'w-full rounded-lg border border-outline-strong bg-surface pl-3 pr-12 font-body text-body-sm text-on-surface placeholder-on-surface-variant transition-colors duration-state-change focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:cursor-not-allowed disabled:bg-surface-elevated disabled:opacity-60 aria-[invalid=true]:border-primary',
              sizeClass,
              className,
            )}
            {...rest}
          />

          <button
            type="button"
            aria-label={show ? 'Hide password' : 'Show password'}
            aria-pressed={show}
            onClick={() => setShow((current) => !current)}
            className="absolute right-1 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-on-surface-variant transition-colors duration-state-change hover:bg-surface-elevated hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary max-lg:h-11 max-lg:w-11"
          >
            {show ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </Field>
    );
  },
);

PasswordInput.displayName = 'PasswordInput';

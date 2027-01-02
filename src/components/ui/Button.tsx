import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  loadingText?: string;
}

const base =
  'inline-flex items-center justify-center whitespace-nowrap rounded border font-label max-lg:min-h-11 max-lg:min-w-11 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-0 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98]';

const variants: Record<ButtonVariant, string> = {
  primary: 'border-transparent bg-primary text-on-primary hover:bg-primary-hover hover:shadow-sm focus-visible:ring-primary',
  secondary:
    'border-outline bg-surface text-on-surface hover:bg-surface-elevated hover:border-outline-strong focus-visible:ring-outline-strong',
  outline:
    'border border-outline-strong bg-transparent text-on-surface hover:bg-surface-elevated hover:border-outline focus-visible:ring-outline-strong',
  ghost:
    'border-transparent bg-transparent text-on-surface-variant hover:bg-surface-elevated hover:text-on-surface focus-visible:ring-outline-strong',
  danger:
    'border-transparent bg-critical text-on-critical hover:bg-critical hover:shadow-sm focus-visible:ring-critical',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-label-sm',
  md: 'h-9 px-4 text-label-lg font-semibold',
  lg: 'h-10 px-5 text-label-lg font-semibold',
  xl: 'px-gutter-xl py-3 text-label-lg font-semibold',
};

const spinnerSizes: Record<ButtonSize, string> = {
  sm: 'h-3.5 w-3.5',
  md: 'h-3.5 w-3.5',
  lg: 'h-4 w-4',
  xl: 'h-4 w-4',
};

/** Shared button appearance so links can look like buttons without duplicating classes. */
export function buttonClassName({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
}: ButtonStyleOptions = {}): string {
  return cn(base, variants[variant], sizes[size], fullWidth && 'w-full', className);
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    fullWidth = false,
    leftIcon,
    rightIcon,
    loadingText,
    disabled,
    autoFocus,
    className,
    children,
    type = 'button',
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      autoFocus={autoFocus}
      data-autofocus={autoFocus ? 'true' : undefined}
      aria-busy={loading || undefined}
      className={buttonClassName({ variant, size, fullWidth, className })}
      {...rest}
    >
      {loading ? (
        <LoaderCircle className={cn('shrink-0 animate-spin-mono', spinnerSizes[size])} aria-hidden="true" />
      ) : (
        leftIcon
      )}
      {loading && loadingText ? loadingText : children}
      {!loading ? rightIcon : null}
    </button>
  );
});

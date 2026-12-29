import { forwardRef, type ButtonHTMLAttributes } from 'react';
import type { LucideProps } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Lucide icon component rendered inside the button. */
  icon?: React.ComponentType<LucideProps>;
  label: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  showBadge?: boolean;
}

const sizeClasses: Record<string, string> = {
  sm: 'h-8 w-8',
  md: 'h-9 w-9',
  lg: 'h-10 w-10',
};

const variantClasses: Record<string, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover',
  secondary: 'bg-surface text-on-surface hover:bg-surface-elevated',
  outline: 'border border-outline-strong bg-transparent text-on-surface hover:bg-surface-elevated',
  ghost: 'bg-transparent text-on-surface-variant hover:bg-surface-elevated hover:text-on-surface',
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon: Icon, label, variant = 'ghost', size = 'md', showBadge, className, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      aria-label={label}
      className={cn(
        'inline-flex items-center justify-center rounded-lg border font-label transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98]',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...rest}
    >
      {Icon && <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />}
      {showBadge ? (
        <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-critical" aria-hidden="true" />
      ) : null}
    </button>
  );
});

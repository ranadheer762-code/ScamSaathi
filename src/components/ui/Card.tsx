import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type CardVariant = 'default' | 'elevated' | 'interactive' | 'outlined';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  variant?: CardVariant;
  padding?: CardPadding;
  children?: ReactNode;
}

const variants: Record<CardVariant, string> = {
  default: 'border border-outline bg-surface-card shadow-sm',
  elevated:
    'border border-outline bg-surface-card shadow-sm hover:shadow-md transition-shadow duration-state-change',
  interactive:
    'border border-outline bg-surface-card transition-all duration-state-change hover:bg-surface-elevated hover:border-outline-strong cursor-pointer',
  outlined: 'border border-outline-strong bg-transparent',
};

const paddings: Record<CardPadding, string> = {
  none: '',
  sm: 'p-gutter-md',
  md: 'p-4',
  lg: 'p-gutter-xl',
};

export function Card({
  as: Component = 'div',
  variant = 'default',
  padding = 'md',
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <Component
      className={cn('rounded-lg', variants[variant], paddings[padding], className)}
      {...rest}
    >
      {children}
    </Component>
  );
}

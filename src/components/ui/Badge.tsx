import type { ReactNode } from 'react';
import {
  CircleAlert,
  CircleCheck,
  Info,
  ShieldAlert,
  ShieldCheck,
  TriangleAlert,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/cn';

export type BadgeVariant =
  | 'high-risk'
  | 'suspicious'
  | 'inconclusive'
  | 'low-evidence'
  | 'verified-intel'
  | 'community-report'
  | 'unverified'
  | 'under-review'
  | 'corroborated'
  | 'rejected'
  | 'expired'
  | 'neutral';

export type BadgeSize = 'sm' | 'md' | 'lg';

export interface BadgeProps {
  variant: BadgeVariant;
  children?: ReactNode;
  size?: BadgeSize;
  icon?: LucideIcon | null;
  className?: string;
}

interface BadgeConfig {
  label: string;
  tone: string;
  icon?: LucideIcon;
}

const badgeConfig: Record<BadgeVariant, BadgeConfig> = {
  'high-risk': {
    label: 'High Risk',
    tone: 'border-critical/30 bg-critical-container text-on-critical-container',
    icon: ShieldAlert,
  },
  suspicious: {
    label: 'Suspicious',
    tone: 'border-warning/30 bg-warning-container text-on-warning-container',
    icon: TriangleAlert,
  },
  inconclusive: {
    label: 'Inconclusive',
    tone: 'border-dashed border-outline-strong bg-surface-elevated text-on-surface-variant',
    icon: CircleAlert,
  },
  'low-evidence': {
    label: 'Low Evidence of Risk',
    tone: 'border-success/40 bg-surface text-success',
    icon: Info,
  },
  'verified-intel': {
    label: 'Verified Intel',
    tone: 'border-primary/30 bg-primary-container text-on-primary-container',
    icon: ShieldCheck,
  },
  'community-report': {
    label: 'Community Report',
    tone: 'border-outline-strong bg-surface text-on-surface',
    icon: Users,
  },
  unverified: {
    label: 'Unverified',
    tone: 'border-dashed border-outline bg-surface text-on-surface-variant',
    icon: TriangleAlert,
  },
  'under-review': {
    label: 'Under Review',
    tone: 'border-outline bg-primary-container text-on-surface',
    icon: undefined,
  },
  corroborated: {
    label: 'Corroborated',
    tone: 'border-primary/20 bg-primary/10 text-primary',
    icon: CircleCheck,
  },
  rejected: {
    label: 'Rejected',
    tone: 'border-outline bg-surface-elevated text-on-surface-variant',
    icon: undefined,
  },
  expired: {
    label: 'Expired',
    tone: 'border-dashed border-outline bg-surface text-on-surface-variant',
    icon: undefined,
  },
  neutral: {
    label: 'Status',
    tone: 'border-outline bg-surface-elevated text-on-surface',
    icon: undefined,
  },
};

const sizeClasses: Record<BadgeSize, string> = {
  sm: 'gap-gutter-xs px-gutter-sm py-gutter-xs text-label-xs',
  md: 'gap-1 px-2.5 py-0.5 text-label-sm',
  lg: 'gap-1.5 px-3 py-1 text-label-md',
};

const iconSizeClasses: Record<BadgeSize, string> = {
  sm: 'h-3.5 w-3.5',
  md: 'h-3.5 w-3.5',
  lg: 'h-4 w-4',
};

export function Badge({ variant, children, size = 'md', icon, className }: BadgeProps) {
  const config = badgeConfig[variant];
  const Icon = icon === undefined ? config.icon : icon;

  return (
    <span
      title={variant === 'low-evidence' ? 'Not a guarantee of safety' : undefined}
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-full border font-medium font-label',
        sizeClasses[size],
        config.tone,
        className,
      )}
    >
      {Icon ? <Icon className={cn('shrink-0', iconSizeClasses[size])} aria-hidden="true" /> : null}
      <span>{children ?? config.label}</span>
      {variant === 'low-evidence' ? <span className="sr-only">, not a guarantee of safety</span> : null}
    </span>
  );
}

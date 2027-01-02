import { AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { ScamAlertPriority, ScamAlertStatus } from '@/data/demoScamAlerts';

const base =
  'inline-flex items-center gap-1 whitespace-nowrap rounded-sm border px-2 py-0.5 font-label text-label-sm';

const priorityTones: Record<ScamAlertPriority, string> = {
  High: 'border-critical/30 bg-critical-container text-on-critical-container',
  Medium: 'border-warning/30 bg-warning-container text-on-warning-container',
  Informational: 'border-outline bg-surface text-on-surface-variant',
};

const priorityIcons = {
  High: AlertTriangle,
  Medium: AlertCircle,
  Informational: Info,
} as const;

const statusTones: Record<ScamAlertStatus, string> = {
  Active: 'border-primary/30 bg-surface text-on-surface',
  Updated: 'border-outline bg-primary-container text-on-surface',
  Resolved: 'border-outline bg-surface text-on-surface-variant',
  Expired: 'border-dashed border-outline bg-surface text-on-surface-variant',
};

export function AlertPriorityBadge({
  priority,
  className,
}: {
  priority: ScamAlertPriority;
  className?: string;
}) {
  const Icon = priorityIcons[priority];
  return (
    <span className={cn(base, priorityTones[priority], className)}>
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{priority}</span>
    </span>
  );
}

export function AlertStatusBadge({
  status,
  className,
}: {
  status: ScamAlertStatus;
  className?: string;
}) {
  return (
    <span className={cn(base, 'px-2', statusTones[status], className)}>{status}</span>
  );
}

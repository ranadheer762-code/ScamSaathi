import { cn } from '@/lib/cn';
import type { ThreatSeverity, ThreatStatus } from '@/data/demoThreatIntelligence';

const base =
  'inline-flex items-center whitespace-nowrap rounded-sm border px-2 py-0.5 font-label text-label-sm';

const severityTones: Record<ThreatSeverity, string> = {
  High: 'border-critical/30 bg-critical-container text-on-critical-container',
  Elevated: 'border-warning/30 bg-warning-container text-on-warning-container',
  Moderate: 'border-outline bg-primary-container text-on-surface',
  Low: 'border-outline bg-surface-elevated text-on-surface-variant',
};

const statusTones: Record<ThreatStatus, string> = {
  Active: 'border-primary/20 bg-primary/10 text-primary',
  'Pending Verification': 'border-dashed border-outline bg-surface text-on-surface',
  Outdated: 'border-outline bg-surface-elevated text-on-surface-variant',
};

export function SeverityBadge({
  severity,
  className,
}: {
  severity: ThreatSeverity;
  className?: string;
}) {
  return <span className={cn(base, severityTones[severity], className)}>{severity}</span>;
}

export function StatusBadge({
  status,
  className,
}: {
  status: ThreatStatus;
  className?: string;
}) {
  return <span className={cn(base, statusTones[status], className)}>{status}</span>;
}

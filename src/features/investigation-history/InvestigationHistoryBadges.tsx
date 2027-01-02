import { ShieldAlert, AlertTriangle, Info, CircleAlert } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { InvestigationStatus, InvestigationType } from '@/data/demoInvestigationHistory';

const base =
  'inline-flex items-center gap-1 whitespace-nowrap rounded-sm border px-2 py-0.5 font-label text-label-sm';

/**
 * Risk classification badges for Investigation History.
 *
 * Uses the same approved risk vocabulary as Badge but scoped to this screen, keeping
 * final risk classifications strictly separate from investigation status.
 */
export function InvestigationHistoryRiskBadge({
  risk,
  className,
}: {
  risk: 'High Risk' | 'Suspicious' | 'Inconclusive' | 'Low Evidence of Risk';
  className?: string;
}) {
  const tones: Record<string, string> = {
    'High Risk': 'border-critical/30 bg-critical-container text-on-critical-container',
    Suspicious: 'border-warning/30 bg-warning-container text-on-warning-container',
    Inconclusive: 'border-dashed border-outline-strong bg-surface-elevated text-on-surface-variant',
    'Low Evidence of Risk': 'border-success/40 bg-surface text-success',
  };
  const icons: Record<string, typeof ShieldAlert> = {
    'High Risk': ShieldAlert,
    Suspicious: AlertTriangle,
    Inconclusive: CircleAlert,
    'Low Evidence of Risk': Info,
  };
  const Icon = icons[risk];
  return (
    <span className={cn(base, tones[risk], className)} title={risk === 'Low Evidence of Risk' ? 'Not a guarantee of safety' : undefined}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{risk}</span>
    </span>
  );
}

/**
 * Investigation status badges. Distinct from risk classification.
 */
export function InvestigationHistoryStatusBadge({
  status,
  className,
}: {
  status: InvestigationStatus;
  className?: string;
}) {
  const tones: Record<InvestigationStatus, string> = {
    Completed: 'border-outline bg-surface-elevated text-on-surface',
    Processing: 'border-outline bg-surface text-on-surface-variant',
    Failed: 'border-outline bg-primary-container text-on-surface',
  };
  const dot = status === 'Completed' ? (
    <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
  ) : status === 'Processing' ? (
    <AlertTriangle className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
  ) : (
    <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
  );
  return (
    <span className={cn(base, tones[status], className)}>
      {dot}
      <span>{status}</span>
    </span>
  );
}

/**
 * Investigation type pill with icon.
 */
export function InvestigationHistoryTypePill({
  type,
  className,
}: {
  type: InvestigationType;
  className?: string;
}) {
  const icons: Record<InvestigationType, typeof ShieldAlert> = {
    URL: ShieldAlert,
    Message: AlertTriangle,
    SMS: AlertTriangle,
    Email: AlertTriangle,
    'Phone Number': AlertTriangle,
  };
  const Icon = icons[type];
  return (
    <span className={cn(base, 'bg-surface text-on-surface-variant border-outline', className)}>
      <Icon className="h-3.5 w-3.5 shrink-0 text-on-surface-variant" aria-hidden="true" />
      <span>{type}</span>
    </span>
  );
}

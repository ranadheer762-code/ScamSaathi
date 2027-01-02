import { ShieldAlert, AlertTriangle, ShieldCheck, History } from 'lucide-react';
import type { InvestigationHistoryRecord } from '@/data/demoInvestigationHistory';
import { cn } from '@/lib/cn';

export interface InvestigationHistoryOverviewProps {
  records: InvestigationHistoryRecord[];
}

const statTones: Record<string, { icon: typeof ShieldAlert; tone: string }> = {
  'High Risk': {
    icon: ShieldAlert,
    tone: 'border-primary/20 bg-primary/10 text-on-surface',
  },
  Suspicious: {
    icon: AlertTriangle,
    tone: 'border-outline bg-primary-container text-on-surface',
  },
  Completed: {
    icon: ShieldCheck,
    tone: 'border-outline bg-surface-elevated text-on-surface',
  },
  total: {
    icon: History,
    tone: 'border-outline bg-surface text-on-surface-variant',
  },
};

/**
 * Overview summary cards showing record counts by risk and status.
 * These are demonstration preview counts only — not actual platform usage statistics.
 */
export function InvestigationHistoryOverview({ records }: InvestigationHistoryOverviewProps) {
  const total = records.length;
  const highRisk = records.filter((r) => r.risk === 'High Risk').length;
  const suspicious = records.filter((r) => r.risk === 'Suspicious').length;
  const completed = records.filter((r) => r.status === 'Completed').length;

  const stats = [
    {
      id: 'total',
      label: 'Total records',
      value: String(total),
      tone: statTones.total.tone,
      Icon: statTones.total.icon,
      caption: 'Demonstration records in this preview',
    },
    {
      id: 'high-risk',
      label: 'High Risk',
      value: String(highRisk),
      tone: statTones['High Risk'].tone,
      Icon: statTones['High Risk'].icon,
      caption: 'Approved risk classification, not a confirmed finding',
    },
    {
      id: 'suspicious',
      label: 'Suspicious',
      value: String(suspicious),
      tone: statTones.Suspicious.tone,
      Icon: statTones.Suspicious.icon,
      caption: 'Approved risk classification, not a confirmed finding',
    },
    {
      id: 'completed',
      label: 'Completed',
      value: String(completed),
      tone: statTones.Completed.tone,
      Icon: statTones.Completed.icon,
      caption: 'Investigation status, separate from risk',
    },
  ];

  return (
    <div
      id="investigation-history-overview"
      className="grid grid-cols-2 gap-gutter-md lg:grid-cols-4"
      aria-label="Investigation history overview"
    >
      {stats.map((stat) => (
        <div
          key={stat.id}
          data-alert-stat={stat.id}
          className={cn(
            'flex flex-col gap-gutter-xs rounded-md border border-outline bg-surface p-gutter-lg',
            stat.id === 'total' && 'bg-surface-card shadow-sm',
          )}
        >
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-0.5">
              <p className="font-label text-label-sm text-on-surface-variant">
                {stat.label}
              </p>
              <span className="font-display text-display-sm text-on-surface">
                {stat.value}
              </span>
            </div>
            <span
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded border',
                stat.tone,
              )}
            >
              <stat.Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            </span>
          </div>
          <p className="font-body text-body-sm text-on-surface-variant">
            {stat.caption}
          </p>
        </div>
      ))}
    </div>
  );
}

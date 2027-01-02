import { ShieldAlert } from 'lucide-react';
import { Badge, type BadgeVariant } from '@/components/ui';
import type { RiskClassification } from '@/data/demoOverview';
import {
  detailArtifactTypeLabels,
  detailCopy,
  type DemoInvestigationDetailRecord,
} from '@/data/demoInvestigationDetail';

export interface InvestigationOverviewProps {
  record: DemoInvestigationDetailRecord;
  status: string;
}

const riskBadgeVariants: Record<RiskClassification, BadgeVariant> = {
  'High Risk': 'high-risk',
  Suspicious: 'suspicious',
  Inconclusive: 'inconclusive',
  'Low Evidence of Risk': 'low-evidence',
};

/**
 * Investigation summary card from Stitch: approved risk badge, honest synthetic evidence
 * strength, demo assessment time, four metadata fields, and a synthetic-classification footer.
 */
export function InvestigationOverview({ record, status }: InvestigationOverviewProps) {
  const { overview } = detailCopy;

  return (
    <section
      aria-label={overview.ariaLabel}
      className="bg-surface-card shadow-sm flex flex-col gap-5 rounded-md border border-outline bg-surface p-6"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2.5">
          <span id="summary-risk-badge" className="inline-flex">
            <Badge
              variant={riskBadgeVariants[record.risk]}
              size="lg"
              icon={ShieldAlert}
              className="font-semibold"
            >
              {record.risk}
            </Badge>
          </span>
          <span
            id="summary-evidence-strength"
            className="inline-flex items-center rounded-sm border border-outline bg-surface-elevated px-3 py-1 font-label text-label-sm text-on-surface"
          >
            {overview.evidencePrefix}
            {record.evidenceStrength}
          </span>
        </div>
        <span
          id="summary-timestamp"
          className="font-body text-body-sm tabular-nums text-on-surface-variant"
        >
          {overview.updatedPrefix}
          {record.updatedLabel}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 border-t border-outline-subtle pt-2 sm:grid-cols-2 lg:grid-cols-5">
        <div className="min-w-0 lg:col-span-2">
          <span className="font-label text-label-sm text-on-surface-variant">
            {overview.labels.artifact}
          </span>
          <p
            id="summary-artifact"
            className="mt-1 break-words font-mono text-mono-sm font-medium text-on-surface [overflow-wrap:anywhere]"
          >
            {record.artifact}
          </p>
        </div>
        <div className="min-w-0">
          <span className="font-label text-label-sm text-on-surface-variant">
            {overview.labels.type}
          </span>
          <p id="summary-artifact-type" className="mt-1 font-body text-body-sm font-medium text-on-surface">
            {detailArtifactTypeLabels[record.artifactType]}
          </p>
        </div>
        <div className="min-w-0">
          <span className="font-label text-label-sm text-on-surface-variant">
            {overview.labels.risk}
          </span>
          <p id="summary-risk" className="mt-1 font-body text-body-sm font-medium text-on-surface">
            {record.risk}
          </p>
        </div>
        <div className="min-w-0">
          <span className="font-label text-label-sm text-on-surface-variant">
            {overview.labels.status}
          </span>
          <p
            id="summary-status-text"
            className="mt-1 break-words font-body text-body-sm font-medium text-on-surface"
          >
            {status}
          </p>
        </div>
      </div>

      <p className="border-t border-outline-subtle pt-3.5 font-body text-body-sm leading-relaxed text-on-surface-variant">
        {overview.footer}
      </p>
    </section>
  );
}

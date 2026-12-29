import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Badge,
  Button,
  DataTable,
  MobileRecordCard,
  Modal,
  type BadgeVariant,
  type DataTableColumn,
} from '@/components/ui';
import {
  demoInvestigations,
  overviewRoutes,
  type InvestigationRecord,
  type InvestigationSourceLabel,
  type RiskClassification,
} from '@/data/demoOverview';

const sourceBadgeVariant: Record<InvestigationSourceLabel, BadgeVariant> = {
  'Verified Intel': 'verified-intel',
  'Community Report': 'community-report',
};

const riskBadgeVariant: Record<RiskClassification, BadgeVariant> = {
  'High Risk': 'high-risk',
  Suspicious: 'suspicious',
  Inconclusive: 'inconclusive',
  'Low Evidence of Risk': 'low-evidence',
};

interface SourceBadgeProps {
  label: InvestigationSourceLabel;
}

function SourceBadge({ label }: SourceBadgeProps) {
  return (
    <Badge variant={sourceBadgeVariant[label]} size="sm">
      {label}
    </Badge>
  );
}

interface RiskBadgeProps {
  risk: RiskClassification;
}

function RiskBadge({ risk }: RiskBadgeProps) {
  return (
    <Badge variant={riskBadgeVariant[risk]} size="sm">
      {risk}
    </Badge>
  );
}

/**
 * Recent Investigations section.
 *
 * Uses the shared DataTable for the desktop/tablet table and the shared MobileRecordCard
 * below 640px. Selecting "Inspect" opens the shared Modal with the submitted artifact, its
 * source classification, and its synthetic risk status. No record links out to a detail page
 * that does not exist yet.
 */
export function RecentInvestigations() {
  const [inspected, setInspected] = useState<InvestigationRecord | null>(null);

  const columns: DataTableColumn<InvestigationRecord>[] = [
    {
      id: 'case-id',
      header: 'Case ID',
      className: 'pl-0',
      headerClassName: 'pl-0',
      cell: (row) => (
        <span className="font-mono text-mono-sm text-on-surface whitespace-nowrap">
          {row.id}
        </span>
      ),
    },
    {
      id: 'artifact',
      header: 'Artifact',
      cell: (row) => (
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="font-mono text-mono-sm text-on-surface whitespace-pre-wrap break-words">
            {row.observedFacts.artifact}
          </span>
          <span className="font-body text-body-sm tabular-nums text-on-surface-variant">
            {row.observedFacts.submittedLabel} · {row.observedFacts.investigationType}
          </span>
        </div>
      ),
    },
    {
      id: 'source',
      header: 'Source',
      cell: (row) => <SourceBadge label={row.source.label} />,
      className: 'whitespace-nowrap',
    },
    {
      id: 'risk',
      header: 'Risk Level',
      cell: (row) => <RiskBadge risk={row.assessment.risk} />,
      className: 'whitespace-nowrap',
    },
    {
      id: 'action',
      header: 'Action',
      align: 'right',
      className: 'whitespace-nowrap pr-0',
      headerClassName: 'pr-0',
      cell: (row) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label={`Inspect case ${row.id}`}
          onClick={() => setInspected(row)}
        >
          Inspect
        </Button>
      ),
    },
  ];

  return (
    <section aria-labelledby="recent-investigations-heading" className="flex min-w-0 flex-col gap-gutter-md rounded-lg border border-outline bg-surface-card p-4 sm:p-5">
      <div className="flex items-end justify-between gap-gutter-md">
        <div className="flex min-w-0 flex-col gap-gutter-xs">
          <h2
            id="recent-investigations-heading"
            className="font-headline text-headline-md text-on-surface"
          >
            Recent Investigations
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Sample demonstration cases distinguishing verified intelligence from community signals.
          </p>
        </div>
        <Link
          to={overviewRoutes.investigationHistory}
          className="shrink-0 whitespace-nowrap rounded-sm font-label text-label-lg text-on-surface hover:underline transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary max-sm:inline-flex max-sm:min-h-11 max-sm:items-center"
        >
          View all
        </Link>
      </div>

      <DataTable
        variant="standard"
        className="max-lg:[&_td]:px-1 max-lg:[&_th]:px-1"
        columns={columns}
        rows={demoInvestigations}
        rowKey={(row) => row.id}
        ariaLabel="Recent investigations — synthetic demonstration cases"
        caption="Recent investigations. All cases, sources, and risk classifications are synthetic demonstration data."
        mobileCard={(row) => (
          <MobileRecordCard
            identifier={row.id}
            title={
              <span className="break-all font-mono text-mono-sm text-on-surface">
                {row.observedFacts.artifact}
              </span>
            }
            subtitle={`${row.observedFacts.submittedLabel} · ${row.observedFacts.investigationType}`}
            status={
              <>
                <SourceBadge label={row.source.label} />
                <RiskBadge risk={row.assessment.risk} />
              </>
            }
            actions={[
              {
                label: 'Inspect',
                onClick: () => setInspected(row),
                ariaLabel: `Inspect case ${row.id}`,
              },
            ]}
          />
        )}
      />

      <Modal
        open={inspected !== null}
        onClose={() => setInspected(null)}
        size="md"
        title={
          inspected ? (
            <span className="flex flex-wrap items-center gap-gutter-sm">
              <span className="font-label text-label-md text-on-surface">Case Inspection</span>
              <span className="rounded border border-outline bg-surface-elevated px-gutter-md py-0.5 font-mono text-mono-sm font-normal text-on-surface-variant">
                {inspected.id}
              </span>
            </span>
          ) : (
            'Case Inspection'
          )
        }
        footer={
          <Button size="md" onClick={() => setInspected(null)}>
            Close
          </Button>
        }
      >
        {inspected ? (
          <div className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">
                Submitted Artifact
              </span>
              <span className="break-all rounded border border-outline bg-surface-elevated p-gutter-lg font-mono text-mono-sm text-on-surface">
                {inspected.observedFacts.artifact}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-gutter-md">
              <div className="flex min-w-0 flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Classification
                </span>
                <span className="font-body text-body-sm text-on-surface">
                  {inspected.source.demoLabel}
                </span>
              </div>
              <div className="flex min-w-0 flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Risk Status
                </span>
                <span className="font-body text-body-sm text-on-surface">
                  {inspected.assessment.risk}
                </span>
              </div>
            </div>

            <p className="border-t border-outline-subtle pt-gutter-md font-body text-body-sm text-on-surface-variant">
              Demonstration record — synthetic example, not a live finding. Review status:{' '}
              {inspected.assessment.reviewStatus}.
            </p>
          </div>
        ) : null}
      </Modal>
    </section>
  );
}

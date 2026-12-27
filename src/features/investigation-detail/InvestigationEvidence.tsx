import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ChevronDown,
  Copy,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { Button, buttonClassName, useToast } from '@/components/ui';
import { detailCopy, type DemoInvestigationDetailRecord } from '@/data/demoInvestigationDetail';
import { copyToClipboard } from '@/lib/clipboard';
import { cn } from '@/lib/cn';

export interface SubmittedEvidenceProps {
  record: DemoInvestigationDetailRecord;
}

/**
 * "Submitted Evidence" section from Stitch: masked original artifact with Copy and
 * Expand/Hide attachment controls, submission metadata, expandable synthetic transcript
 * preview, and the extracted artifacts table (stacked cards below `sm`).
 */
export function SubmittedEvidence({ record }: SubmittedEvidenceProps) {
  const { toast } = useToast();
  const { evidence } = detailCopy;
  const [expanded, setExpanded] = useState(false);

  async function handleCopyArtifact() {
    const copied = await copyToClipboard(record.artifact);
    toast(copied ? evidence.copiedToast : evidence.copyFailedToast, copied ? undefined : { variant: 'error' });
  }

  return (
    <section
      aria-label={evidence.ariaLabel}
      className="flex flex-col gap-4 border-t border-outline-subtle pt-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-title text-title-md font-semibold tracking-tight text-on-surface">
          {evidence.heading}
        </h2>
        <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-on-surface-variant">
          <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{evidence.privacyNote}</span>
        </span>
      </div>

      <div className="flex flex-col gap-4 rounded-md border border-outline bg-surface-elevated p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="font-label text-label-sm text-on-surface-variant">
              {evidence.eyebrow}
            </span>
            <code
              id="detail-artifact-value"
              className="block whitespace-pre-wrap break-words font-mono text-mono-md leading-relaxed text-on-surface [overflow-wrap:anywhere]"
            >
              {record.artifact}
            </code>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button
              id="copy-evidence-btn"
              type="button"
              variant="secondary"
              size="sm"
              leftIcon={<Copy className="h-3.5 w-3.5 shrink-0 text-on-surface-variant" aria-hidden="true" />}
              onClick={handleCopyArtifact}
              className="!px-3"
            >
              {evidence.copyLabel}
            </Button>
            <Button
              id="toggle-raw-btn"
              type="button"
              variant="secondary"
              size="sm"
              aria-expanded={expanded}
              aria-controls="raw-attachment-panel"
              onClick={() => setExpanded((current) => !current)}
              rightIcon={
                <ChevronDown
                  className={cn(
                    'h-3.5 w-3.5 shrink-0 text-on-surface-variant transition-transform duration-150',
                    expanded && 'rotate-180',
                  )}
                  aria-hidden="true"
                />
              }
              className="!px-3"
            >
              {expanded ? evidence.collapseLabel : evidence.expandLabel}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-outline pt-3 font-body text-body-sm sm:grid-cols-2 lg:grid-cols-4">
          <div className="min-w-0">
            <span className="font-label text-label-sm text-on-surface-variant">
              {evidence.labels.method}
            </span>
            <p className="mt-0.5 break-words text-on-surface">{record.submission.method}</p>
          </div>
          <div className="min-w-0">
            <span className="font-label text-label-sm text-on-surface-variant">
              {evidence.labels.timestamp}
            </span>
            <p className="mt-0.5 break-words tabular-nums text-on-surface">
              {record.submission.timestamp}
            </p>
          </div>
          <div className="min-w-0">
            <span className="font-label text-label-sm text-on-surface-variant">
              {evidence.labels.attachment}
            </span>
            <p
              id="attachment-file-label"
              className="mt-0.5 break-words font-mono text-mono-sm text-on-surface [overflow-wrap:anywhere]"
            >
              {record.submission.attachmentName} ({record.submission.attachmentSize})
            </p>
          </div>
          <div className="min-w-0">
            <span className="font-label text-label-sm text-on-surface-variant">
              {evidence.labels.privacy}
            </span>
            <p className="mt-0.5 break-words text-on-surface">{record.submission.privacy}</p>
          </div>
        </div>

        <div
          id="raw-attachment-panel"
          hidden={!expanded}
          className="flex flex-col gap-1.5 rounded border border-outline bg-surface p-4"
        >
          <span className="font-label text-label-sm text-on-surface-variant">
            {record.submission.previewLabel}
          </span>
          <pre className="whitespace-pre-wrap break-words font-mono text-mono-sm leading-relaxed text-on-surface [overflow-wrap:anywhere]">
            {record.submission.previewText}
          </pre>
        </div>
      </div>

      {/* Tablet and desktop: extracted artifacts table */}
      <div
        id="extracted-table-wrap"
        className="hidden overflow-x-auto rounded-md border border-outline bg-surface sm:block"
      >
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">{evidence.extracted.caption}</caption>
          <thead>
            <tr className="border-b border-outline bg-surface-elevated">
              <th
                scope="col"
                className="whitespace-nowrap px-4 py-3 font-label text-label-sm text-on-surface-variant"
              >
                {evidence.extracted.columns.type}
              </th>
              <th
                scope="col"
                className="px-4 py-3 font-label text-label-sm text-on-surface-variant"
              >
                {evidence.extracted.columns.value}
              </th>
              <th
                scope="col"
                className="whitespace-nowrap px-4 py-3 font-label text-label-sm text-on-surface-variant"
              >
                {evidence.extracted.columns.redaction}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-subtle font-body text-body-sm">
            {record.extracted.map((item) => (
              <tr key={item.id}>
                <td className="whitespace-nowrap px-4 py-3 align-top font-medium text-on-surface">
                  {item.type}
                </td>
                <td className="break-words px-4 py-3 align-top font-mono text-mono-sm text-on-surface [overflow-wrap:anywhere]">
                  {item.value}
                </td>
                <td className="whitespace-nowrap px-4 py-3 align-top text-on-surface-variant">
                  {item.redaction}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: stacked extracted-artifact cards */}
      <ul
        id="extracted-mobile-list"
        aria-label={evidence.extracted.mobileLabel}
        className="divide-y divide-outline-subtle rounded-md border border-outline bg-surface sm:hidden"
      >
        {record.extracted.map((item) => (
          <li key={item.id} className="flex flex-col gap-1.5 p-4">
            <span className="font-label text-label-sm text-on-surface-variant">
              {item.type}
            </span>
            <code className="break-words font-mono text-mono-sm text-on-surface [overflow-wrap:anywhere]">
              {item.value}
            </code>
            <span className="font-body text-body-sm text-on-surface-variant">{item.redaction}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * "Threat Intelligence References" section from Stitch. Keeps the external-intelligence lane
 * separate without inventing an advisory identifier, source, verification status, or timestamp:
 * the single row states plainly that no external lookup was performed.
 */
export function ThreatIntelligenceReferences() {
  const { intel } = detailCopy;

  return (
    <section
      aria-label={intel.ariaLabel}
      className="flex flex-col gap-4 border-t border-outline-subtle pt-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-title text-title-md font-semibold tracking-tight text-on-surface">
          {intel.heading}
        </h2>
        <span className="font-body text-body-sm text-on-surface-variant">{intel.helper}</span>
      </div>

      <div
        id="threat-intel-reference"
        className="divide-y divide-outline-subtle rounded-md border border-outline bg-surface"
      >
        <div className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center">
          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-sm border border-outline bg-surface-elevated px-2.5 py-0.5 font-label text-label-sm text-on-surface">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{intel.badge}</span>
              </span>
              <span className="break-words font-body text-body-sm font-medium text-on-surface">
                {intel.title}
              </span>
              <span className="inline-flex items-center rounded-sm border border-dashed border-outline bg-surface px-2.5 py-0.5 font-label text-label-sm text-on-surface-variant">
                {intel.status}
              </span>
            </div>
            <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
              {intel.body}
            </p>
            <span className="font-body text-body-sm text-on-surface-variant">
              {intel.footer}
            </span>
          </div>

          <Link
            id="view-advisory-link"
            to={intel.actionHref}
            className={buttonClassName({
              variant: 'secondary',
              size: 'sm',
              className: 'shrink-0 self-start !px-3 lg:self-center',
            })}
          >
            <span>{intel.actionLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-on-surface-variant" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

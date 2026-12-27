import { useState } from 'react';
import { ChevronDown, Copy, FileCheck, ShieldCheck, Users } from 'lucide-react';
import { Button, useToast } from '@/components/ui';
import {
  describeArtifact,
  resultsCopy,
  threatIntelRows,
  type IntelIcon,
  type ParsedResultState,
} from '@/data/demoResults';
import { copyToClipboard } from '@/lib/clipboard';
import { cn } from '@/lib/cn';

export interface InvestigatedArtifactProps {
  result: ParsedResultState;
}

/**
 * "Investigated Artifact" section from Stitch. Displays the submitted artifact exactly as
 * entered (no masking, defanging, or external inspection) with Copy and Expand details controls.
 */
export function InvestigatedArtifact({ result }: InvestigatedArtifactProps) {
  const { toast } = useToast();
  const [expanded, setExpanded] = useState(false);
  const { artifact: copy, timestamps } = resultsCopy;
  const { eyebrow, typeLabel } = describeArtifact(result.artifactMode, result.artifact);

  async function handleCopyArtifact() {
    const copied = await copyToClipboard(result.artifact);
    toast(copied ? copy.copiedToast : copy.copyFailedToast, copied ? undefined : { variant: 'error' });
  }

  return (
    <section
      aria-label={copy.heading}
      className="flex flex-col gap-3.5 border-t border-outline-subtle pt-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-title text-title-md font-semibold tracking-tight text-on-surface">
          {copy.heading}
        </h2>
        <span className="font-body text-body-sm tabular-nums text-on-surface-variant">
          {copy.timePrefix}
          {timestamps.submitted}
        </span>
      </div>

      <div className="flex flex-col gap-4 rounded-md border border-outline bg-surface-elevated p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <span className="font-label text-label-sm text-on-surface-variant">
              {eyebrow}
            </span>
            <code
              id="artifact-value"
              className="block whitespace-pre-wrap break-words font-mono text-mono-md leading-relaxed text-on-surface [overflow-wrap:anywhere]"
            >
              {result.artifact}
            </code>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button
              id="copy-artifact-btn"
              type="button"
              variant="secondary"
              size="sm"
              leftIcon={<Copy className="h-3.5 w-3.5 shrink-0 text-on-surface-variant" aria-hidden="true" />}
              onClick={handleCopyArtifact}
              className="!px-3"
            >
              {copy.copyLabel}
            </Button>
            <Button
              id="toggle-artifact-btn"
              type="button"
              variant="secondary"
              size="sm"
              aria-expanded={expanded}
              aria-controls="artifact-expanded"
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
              {expanded ? copy.collapseLabel : copy.expandLabel}
            </Button>
          </div>
        </div>

        <div
          id="artifact-expanded"
          hidden={!expanded}
          className="grid grid-cols-1 gap-5 border-t border-outline pt-4 font-body text-body-sm sm:grid-cols-3"
        >
          <div className="min-w-0">
            <span className="font-label text-label-sm text-on-surface-variant">
              {copy.details.typeLabel}
            </span>
            <p className="mt-1 break-words text-on-surface">{typeLabel}</p>
          </div>
          <div className="min-w-0">
            <span className="font-label text-label-sm text-on-surface-variant">
              {copy.details.contextLabel}
            </span>
            <p className="mt-1 break-words text-on-surface [overflow-wrap:anywhere]">
              {result.context ?? copy.details.contextEmpty}
            </p>
          </div>
          <div className="min-w-0">
            <span className="font-label text-label-sm text-on-surface-variant">
              {copy.details.verificationLabel}
            </span>
            <p className="mt-1 text-on-surface">{copy.details.verificationValue}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

const intelIcons: Record<IntelIcon, typeof ShieldCheck> = {
  shield: ShieldCheck,
  file: FileCheck,
  users: Users,
};

/**
 * "Threat Intelligence Matches" section from Stitch. The three rows mirror the approved layout
 * but never name or invent an external source: every lane states that no lookup was performed,
 * and the unverified community lane stays dashed and explicitly unconfirmed.
 */
export function ThreatIntelligenceMatches() {
  const { intel } = resultsCopy;

  return (
    <section
      aria-label={intel.heading}
      className="flex flex-col gap-3.5 border-t border-outline-subtle pt-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-title text-title-md font-semibold tracking-tight text-on-surface">
          {intel.heading}
        </h2>
        <span className="font-body text-body-sm text-on-surface-variant">{intel.helper}</span>
      </div>

      <div
        id="intel-matches-list"
        className="divide-y divide-outline-subtle rounded-md border border-outline bg-surface"
      >
        {threatIntelRows.map((row) => {
          const Icon = intelIcons[row.icon];
          return (
            <div
              key={row.id}
              className={cn(
                'flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center',
                row.dashed && 'bg-surface-elevated/40',
              )}
            >
              <div className="flex min-w-0 flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-0.5 font-label text-label-sm',
                      row.dashed
                        ? 'border-dashed border-outline bg-surface text-on-surface-variant'
                        : 'border-outline bg-surface-elevated text-on-surface',
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{row.badge}</span>
                  </span>
                  <span className="break-words font-body text-body-sm font-medium text-on-surface">
                    {row.title}
                  </span>
                </div>
                <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
                  {row.description}
                </p>
              </div>
              <span className="shrink-0 whitespace-nowrap font-body text-body-sm tabular-nums text-on-surface-variant">
                {row.status}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

import { Fragment, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Tabs, type TabItem } from '@/components/ui';
import {
  artifactInputModes,
  artifactPanelCopy,
  artifactSamples,
  overviewRoutes,
  type ArtifactModeId,
  type ArtifactSample,
} from '@/data/demoOverview';
import { setInvestigationDraft } from '@/lib/investigationSession';

const chipClass =
  'inline-flex items-center gap-gutter-xs rounded border border-outline bg-surface px-gutter-md py-gutter-xs font-mono text-mono-sm text-on-surface transition-colors duration-state-change hover:bg-surface-elevated hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary max-sm:min-h-11';

/**
 * Overview quick-action panel, labelled "Investigate an Artifact" in the approved Stitch
 * Overview reference (Horizontal Investigation Panel).
 *
 * The panel collects an artifact and hands it to the New Investigation screen; it does not run
 * any analysis itself, so there is no simulated "check completed" feedback or fabricated case
 * here. "Report Anonymously" opens Community Reports. Both actions are real route navigations.
 */
export function QuickActions() {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [mode, setMode] = useState<ArtifactModeId>('url');
  const [artifact, setArtifact] = useState('');
  const [error, setError] = useState<string | undefined>(undefined);

  const activeMode = artifactInputModes.find((item) => item.id === mode) ?? artifactInputModes[0];

  const tabItems: TabItem[] = artifactInputModes.map((item) => ({
    id: item.id,
    label: item.label,
  }));

  function handleModeChange(nextValue: string) {
    const nextMode = artifactInputModes.find((item) => item.id === nextValue);
    if (!nextMode) return;
    setMode(nextMode.id);
    setError(undefined);
  }

  function handleArtifactChange(nextValue: string) {
    setArtifact(nextValue);
    if (error) setError(undefined);
  }

  function handleSampleClick(sample: ArtifactSample) {
    setMode(sample.mode);
    setArtifact(sample.value);
    setError(undefined);
    inputRef.current?.focus();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = artifact.trim();
    if (!value) {
      setError(artifactPanelCopy.emptyArtifactError);
      inputRef.current?.focus();
      return;
    }

    // Hand off the prefilled artifact through in-memory state only. Raw typed content must not
    // be placed in URL parameters or React Router history state (Phase 19 privacy requirement).
    setInvestigationDraft({
      artifact: value,
      artifactMode: activeMode.id,
      syntheticDemo: true,
    });
    navigate(overviewRoutes.newInvestigation);
  }

  return (
    <section
      aria-labelledby="quick-investigate-heading"
      className="flex min-w-0 flex-col gap-gutter-lg rounded-lg border border-outline bg-surface-card p-gutter-lg"
    >
      <div className="flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-end">
        <div className="flex min-w-0 flex-col gap-gutter-xs">
          <h2
            id="quick-investigate-heading"
            className="font-headline text-headline-md text-on-surface"
          >
            {artifactPanelCopy.heading}
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            {artifactPanelCopy.description}
          </p>
        </div>

        <Tabs
          items={tabItems}
          value={mode}
          onValueChange={handleModeChange}
          variant="pills"
          ariaLabel="Input mode"
          className="shrink-0"
        />
      </div>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col items-stretch gap-gutter-md sm:flex-row sm:items-start"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-gutter-sm">
          <Input
            ref={inputRef}
            id="artifact-input"
            aria-label="Suspicious artifact"
            placeholder={activeMode.placeholder}
            value={artifact}
            onChange={(event) => handleArtifactChange(event.target.value)}
            error={error}
            font="mono"
            autoComplete="off"
            spellCheck={false}
            containerClassName="min-w-0"
            className="!h-11 !bg-surface-elevated !px-gutter-lg !text-mono-md focus:!bg-surface"
          />

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="font-label text-label-sm text-on-surface-variant">
              {artifactPanelCopy.sampleIntro}
            </span>
            {artifactSamples.map((sample, index) => (
              <Fragment key={sample.id}>
                {index > 0 ? (
                  <span aria-hidden="true" className="text-outline-subtle max-sm:hidden">
                    ·
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={() => handleSampleClick(sample)}
                  className={chipClass}
                >
                  {sample.label}
                </button>
              </Fragment>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-stretch gap-gutter-sm sm:flex-row sm:items-center">
          <Button type="submit" size="xl" className="max-sm:min-h-11">
            {artifactPanelCopy.submitLabel}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="xl"
            onClick={() => navigate(overviewRoutes.communityReports)}
            className="max-sm:min-h-11"
          >
            {artifactPanelCopy.secondaryLabel}
          </Button>
        </div>
      </form>
    </section>
  );
}

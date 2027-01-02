import { ChevronDown, Info, Lock, ShieldAlert, Sparkles } from 'lucide-react';
import { aiResultsCopy } from '@/data/aiResultsCopy';
import { mayuraLanguageLabel } from '@/data/translationCopy';
import { redactPii } from '@/lib/redaction';
import type { StoredAiMessageResult } from '@/types/analysis';

export interface AiMessageAnalysisResultsProps {
  result: StoredAiMessageResult;
}

function safeAiText(value: string): string {
  // Model output is untrusted text. React escapes it as text; URLs, emails, phone-like numbers
  // and domains are masked best-effort for display only (not a guarantee of anonymisation).
  return redactPii(value);
}

/** High-contrast monochrome marker for any AI-generated analytical surface. */
function AiGeneratedBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-sm bg-primary px-2.5 py-0.5 font-label text-label-sm uppercase tracking-wide text-on-primary">
      <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {aiResultsCopy.aiGeneratedBadge}
    </span>
  );
}

/**
 * Phase 19 AI-generated message analysis results.
 *
 * Keeps the approved four evidence lanes separate, labels output as unverified AI-generated
 * analytical assistance, assigns no final risk classification, and never offers a copy action
 * for the raw submitted message. Observed facts are held in memory only for this view.
 */
export function AiMessageAnalysisResults({ result }: AiMessageAnalysisResultsProps) {
  const copy = aiResultsCopy;
  const { analysis, metadata } = result;
  const translatedAnalysis =
    result.analysisInput === 'translated' && result.translation ? result.translation : null;

  const summary = safeAiText(analysis.summary);
  const precautions = analysis.recommended_precautions.map(safeAiText);
  const limitations = analysis.limitations.map(safeAiText);

  const metadataFields = [
    {
      label: copy.metadataLabels.id,
      value: result.id,
      className: 'break-all font-mono text-mono-sm font-medium text-on-surface',
    },
    {
      label: copy.metadataLabels.type,
      value: copy.metadataValues.type,
      className: 'font-medium text-on-surface',
    },
    {
      label: copy.metadataLabels.status,
      value: copy.metadataValues.status,
      className: 'leading-relaxed text-on-surface',
    },
    {
      label: copy.metadataLabels.provider,
      value: copy.metadataValues.provider,
      className: 'font-medium text-on-surface',
    },
    {
      label: copy.metadataLabels.model,
      value: metadata.model,
      className: 'break-all font-mono text-mono-sm font-medium text-on-surface',
    },
    {
      label: copy.metadataLabels.aiGenerated,
      value: copy.metadataValues.aiGenerated,
      className: 'font-medium text-on-surface',
    },
    {
      label: copy.metadataLabels.analysisInput,
      value: translatedAnalysis
        ? copy.metadataValues.analysisInputTranslated
        : copy.metadataValues.analysisInputOriginal,
      className: 'font-medium text-on-surface',
    },
    ...(translatedAnalysis
      ? [
          {
            label: copy.metadataLabels.translationModel,
            value: translatedAnalysis.model,
            className: 'break-all font-mono text-mono-sm font-medium text-on-surface',
          },
          {
            label: copy.metadataLabels.translationLanguages,
            value: `${mayuraLanguageLabel(translatedAnalysis.sourceLanguage)} → ${mayuraLanguageLabel(translatedAnalysis.targetLanguage)}`,
            className: 'leading-relaxed text-on-surface',
          },
        ]
      : []),
    {
      label: copy.metadataLabels.requestId,
      value: result.requestId,
      className: 'break-all font-mono text-mono-sm text-on-surface',
    },
    {
      label: copy.metadataLabels.dataHandling,
      value: copy.metadataValues.dataHandling,
      className: 'leading-relaxed text-on-surface',
    },
    {
      label: copy.metadataLabels.externalChecks,
      value: copy.metadataValues.externalChecks,
      className: 'font-medium text-on-surface',
    },
  ];

  const lanes = [
    {
      key: 'observed-facts',
      title: copy.laneTitles.observed,
      body: translatedAnalysis ? copy.laneObservedTranslatedBody : copy.laneObservedBody,
      muted: false,
      dashed: false,
    },
    {
      key: 'analytical-observations',
      title: copy.laneTitles.analytical,
      body: translatedAnalysis ? copy.laneAnalyticalTranslatedBody : copy.laneAnalyticalBody,
      muted: true,
      dashed: false,
    },
    {
      key: 'external-intelligence',
      title: copy.laneTitles.external,
      body: copy.laneExternalBody,
      muted: false,
      dashed: false,
    },
    {
      key: 'unverified-community-claims',
      title: copy.laneTitles.community,
      body: copy.laneCommunityBody,
      muted: true,
      dashed: true,
    },
  ];

  return (
    <>
      <div
        id="ai-results-notice"
        role="note"
        className="flex items-start gap-gutter-md rounded-md border border-outline bg-surface-elevated px-gutter-lg py-gutter-md"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-on-surface" aria-hidden="true" />
        <div className="flex min-w-0 flex-col gap-1.5">
          <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
            <span className="font-medium text-on-surface">{copy.noticeLead}</span>{' '}
            {copy.noticeBody}
          </p>
          <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
            {copy.maskingNote}
          </p>
          {translatedAnalysis ? (
            <p
              id="ai-translated-analysis-notice"
              className="rounded border border-outline bg-surface px-3 py-2 font-body text-body-sm leading-relaxed text-on-surface"
            >
              {copy.translatedAnalysisNotice}
            </p>
          ) : null}
        </div>
      </div>

      <div id="ai-results-report-body" className="flex flex-col gap-9">
        <section data-ai="true"
          id="ai-summary-card"
          aria-label="AI analytical summary"
          className="flex flex-col gap-4 rounded-md border border-primary/30 bg-primary/[0.04] p-6"
        >
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2.5">
              <ShieldAlert className="h-4 w-4 shrink-0 text-on-surface" aria-hidden="true" />
              <h2 className="font-title text-title-md font-semibold tracking-tight text-on-surface">
                {copy.summaryHeading}
              </h2>
              <AiGeneratedBadge />
              <span className="rounded-sm border border-outline bg-primary-container px-2.5 py-0.5 font-label text-label-sm text-on-primary-container">
                {copy.headerChip}
              </span>
            </div>
            <span
              id="ai-no-risk-classification"
              className="inline-flex w-fit items-center rounded-sm border border-outline bg-surface-elevated px-2.5 py-0.5 font-label text-label-sm text-on-surface"
            >
              {copy.noRiskAssigned}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-body text-body-sm text-on-surface-variant">
            <span>
              {copy.providerLabel}:{' '}
              <strong className="font-medium text-on-surface">{metadata.provider}</strong>
            </span>
            <span>
              {copy.modelLabel}:{' '}
              <strong className="font-mono text-mono-sm font-medium text-on-surface">
                {metadata.model}
              </strong>
            </span>
            <span>
              {copy.aiGeneratedLabel}:{' '}
              <strong className="font-medium text-on-surface">{copy.aiGeneratedValue}</strong>
            </span>
            <span>
              {copy.analysisInputLabel}:{' '}
              <strong
                id="ai-summary-analysis-input"
                className="font-medium text-on-surface"
              >
                {translatedAnalysis
                  ? copy.analysisInputTranslated
                  : copy.analysisInputOriginal}
              </strong>
            </span>
          </div>

          <p
            id="ai-summary-text"
            className="max-w-4xl break-words font-body text-body-md leading-relaxed text-on-surface [overflow-wrap:anywhere]"
          >
            {summary}
          </p>
        </section>

        <section
          id="ai-observed-facts"
          aria-label={copy.observedHeading}
          className="flex flex-col gap-3.5 border-t border-outline-subtle pt-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-title text-title-md font-semibold tracking-tight text-on-surface">
              {copy.observedHeading}
            </h2>
            <span className="rounded-sm border border-outline bg-surface-elevated px-2.5 py-0.5 font-label text-label-sm text-on-surface-variant">
              {copy.observedTag}
            </span>
          </div>
          <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
            {copy.observedDescription}
          </p>
          <p
            id="ai-observed-message"
            className="whitespace-pre-wrap break-words rounded-md border border-outline bg-surface-elevated p-4 font-mono text-mono-sm leading-relaxed text-on-surface [overflow-wrap:anywhere]"
          >
            {result.message}
          </p>
          <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
            {copy.observedFootnote}
          </p>
          {translatedAnalysis ? (
            <p
              id="ai-observed-translated-note"
              className="rounded border border-outline bg-surface-elevated px-3 py-2 font-body text-body-sm leading-relaxed text-on-surface"
            >
              {copy.observedTranslatedNote}
            </p>
          ) : null}
        </section>

        <section data-ai="true"
          id="ai-observations"
          aria-label={copy.observationsHeading}
          className="flex flex-col gap-3.5 border-t border-outline-subtle pt-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-title text-title-md font-semibold tracking-tight text-on-surface">
                {copy.observationsHeading}
              </h2>
              <AiGeneratedBadge />
            </div>
            <span className="rounded-sm border border-outline bg-surface-elevated px-2.5 py-0.5 font-label text-label-sm text-on-surface-variant">
              {copy.observationsTag}
            </span>
          </div>

          {translatedAnalysis ? (
            <div
              id="ai-translated-input"
              className="flex flex-col gap-2 rounded-md border border-outline bg-surface-elevated p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-title text-title-sm font-semibold text-on-surface">
                  {copy.translatedInputHeading}
                </h3>
                <span className="rounded-sm border border-outline bg-surface px-2.5 py-0.5 font-label text-label-sm text-on-surface-variant">
                  {copy.translatedInputTag}
                </span>
              </div>
              <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
                {copy.translatedInputDescription}
              </p>
              <p
                id="ai-translated-input-text"
                className="whitespace-pre-wrap break-words rounded border border-outline bg-surface p-3 font-mono text-mono-sm leading-relaxed text-on-surface [overflow-wrap:anywhere]"
              >
                {safeAiText(translatedAnalysis.translatedText)}
              </p>
              <p
                id="ai-translated-input-meta"
                className="font-body text-body-sm leading-relaxed text-on-surface-variant"
              >
                {copy.translatedInputMetaPrefix}:{' '}
                <span className="font-medium text-on-surface">
                  {mayuraLanguageLabel(translatedAnalysis.sourceLanguage)}
                </span>{' '}
                · {copy.translatedInputMetaTargetPrefix}:{' '}
                <span className="font-medium text-on-surface">
                  {mayuraLanguageLabel(translatedAnalysis.targetLanguage)}
                </span>{' '}
                · {copy.translatedInputMetaModelPrefix}:{' '}
                <span className="font-mono text-mono-sm font-medium text-on-surface">
                  {translatedAnalysis.model}
                </span>
              </p>
            </div>
          ) : null}

          {analysis.observations.length === 0 ? (
            <p
              id="ai-observations-empty"
              className="rounded-md border border-outline px-5 py-6 font-body text-body-sm text-on-surface-variant"
            >
              {copy.observationsEmpty}
            </p>
          ) : (
            <ul
              id="ai-observations-list"
              className="divide-y divide-outline-subtle rounded-md border border-primary/30 bg-primary/[0.04]"
            >
              {analysis.observations.map((observation, index) => (
                <li
                  key={`observation-${index}`}
                  data-ai-observation
                  className="flex flex-col gap-2 p-5"
                >
                  <h3 className="break-words font-title text-title-sm font-semibold text-on-surface">
                    {safeAiText(observation.title)}
                  </h3>
                  <p className="break-words font-body text-body-sm leading-relaxed text-on-surface [overflow-wrap:anywhere]">
                    {safeAiText(observation.explanation)}
                  </p>
                  <p className="break-words rounded border border-outline-subtle bg-surface-elevated px-3 py-2 font-body text-body-sm leading-relaxed text-on-surface-variant [overflow-wrap:anywhere]">
                    <span className="font-label text-label-sm text-on-surface">
                      {copy.evidencePrefix}
                    </span>
                    <span className="font-mono text-mono-sm">
                      {safeAiText(observation.evidence)}
                    </span>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section data-ai="true"
          id="ai-indicators"
          aria-label={copy.indicatorsHeading}
          className="flex flex-col gap-3.5 border-t border-outline-subtle pt-8"
        >
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-title text-title-md font-semibold tracking-tight text-on-surface">
              {copy.indicatorsHeading}
            </h2>
            <AiGeneratedBadge />
          </div>

          {analysis.potential_indicators.length === 0 ? (
            <p
              id="ai-indicators-empty"
              className="rounded-md border border-outline px-5 py-6 font-body text-body-sm leading-relaxed text-on-surface-variant"
            >
              {copy.indicatorsEmpty}
            </p>
          ) : (
            <ul
              id="ai-indicators-list"
              className="divide-y divide-outline-subtle rounded-md border border-primary/30 bg-primary/[0.04]"
            >
              {analysis.potential_indicators.map((indicator, index) => (
                <li
                  key={`indicator-${index}`}
                  data-ai-indicator
                  className="flex flex-col gap-2 p-5"
                >
                  <div className="flex items-start gap-2">
                    <Lock
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-on-surface-variant"
                      aria-hidden="true"
                    />
                    <h3 className="break-words font-title text-title-sm font-semibold text-on-surface">
                      {safeAiText(indicator.label)}
                    </h3>
                  </div>
                  <p className="break-words font-body text-body-sm leading-relaxed text-on-surface [overflow-wrap:anywhere]">
                    {safeAiText(indicator.explanation)}
                  </p>
                  <p className="break-words font-body text-body-sm leading-relaxed text-on-surface-variant [overflow-wrap:anywhere]">
                    <span className="font-label text-label-sm text-on-surface">
                      {copy.excerptPrefix}
                    </span>
                    {indicator.message_excerpt.trim().length > 0 ? (
                      <span className="font-mono text-mono-sm">
                        “{safeAiText(indicator.message_excerpt)}”
                      </span>
                    ) : (
                      copy.noExcerpt
                    )}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="grid grid-cols-1 gap-8 border-t border-outline-subtle pt-8 lg:grid-cols-12">
          <section data-ai="true"
            id="ai-precautions"
            aria-label={copy.precautionsHeading}
            className="flex flex-col gap-3.5 lg:col-span-6"
          >
            <h2 className="font-title text-title-md font-semibold tracking-tight text-on-surface">
              {copy.precautionsHeading}
            </h2>
            <ul
              id="ai-precautions-list"
              className="divide-y divide-outline-subtle rounded-md border border-outline bg-surface"
            >
              {precautions.map((item, index) => (
                <li
                  key={`precaution-${index}`}
                  className="flex items-start gap-3 px-5 py-4 font-body text-body-sm leading-relaxed text-on-surface"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                  />
                  <span className="break-words [overflow-wrap:anywhere]">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section data-ai="true"
            id="ai-limitations"
            aria-label={copy.limitationsHeading}
            className="flex flex-col gap-3.5 lg:col-span-6"
          >
            <h2 className="font-title text-title-md font-semibold tracking-tight text-on-surface">
              {copy.limitationsHeading}
            </h2>
            <ul
              id="ai-limitations-list"
              className="divide-y divide-outline-subtle rounded-md border border-outline bg-surface-elevated"
            >
              {limitations.map((item, index) => (
                <li
                  key={`limitation-${index}`}
                  className="flex items-start gap-3 px-5 py-4 font-body text-body-sm leading-relaxed text-on-surface"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-on-surface-variant"
                  />
                  <span className="break-words [overflow-wrap:anywhere]">{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section
          id="ai-evidence-lanes"
          aria-label={copy.lanesHeading}
          className="flex flex-col gap-3.5 border-t border-outline-subtle pt-8"
        >
          <div className="flex flex-col gap-1">
            <h2 className="font-title text-title-md font-semibold tracking-tight text-on-surface">
              {copy.lanesHeading}
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">{copy.lanesNote}</p>
          </div>
          <div className="grid grid-cols-1 gap-5 rounded-md border border-outline bg-surface p-6 sm:grid-cols-2">
            {lanes.map((lane) => (
              <div
                key={lane.key}
                data-ai-lane={lane.key}
                className={`flex flex-col gap-1.5 rounded-md p-3 ${
                  lane.dashed ? 'border border-dashed border-outline' : 'border border-outline-subtle'
                } ${lane.muted ? 'bg-surface-elevated' : 'bg-surface'}`}
              >
                <h3 className="font-label text-label-md font-semibold text-on-surface">
                  {lane.title}
                </h3>
                <p className="break-words font-body text-body-sm leading-relaxed text-on-surface-variant [overflow-wrap:anywhere]">
                  {lane.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section aria-label={copy.metadataAriaLabel} className="pt-4">
          <details className="group rounded-md border border-outline bg-surface">
            <summary className="flex cursor-pointer list-none select-none items-center justify-between gap-3 rounded-md px-6 py-4 transition-colors duration-150 hover:bg-surface-elevated [&::-webkit-details-marker]:hidden">
              <h2 className="font-title text-title-md text-on-surface">
                {copy.metadataHeading}
              </h2>
              <span className="inline-flex shrink-0 items-center gap-1.5 font-label text-label-sm text-on-surface-variant">
                <span>{copy.metadataHint}</span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 transition-transform duration-150 group-open:rotate-180"
                  aria-hidden="true"
                />
              </span>
            </summary>
            <div className="grid grid-cols-1 gap-6 border-t border-outline-subtle px-6 py-5 font-body text-body-sm sm:grid-cols-2 lg:grid-cols-3">
              {metadataFields.map((field) => (
                <div key={field.label} className="min-w-0">
                  <span className="font-label text-label-sm text-on-surface-variant">
                    {field.label}
                  </span>
                  <p
                    className={`mt-1 break-words [overflow-wrap:anywhere] ${field.className}`}
                  >
                    {field.value}
                  </p>
                </div>
              ))}
            </div>
          </details>
        </section>
      </div>
    </>
  );
}

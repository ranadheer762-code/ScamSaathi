import { useEffect, useRef } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CircleAlert, Cpu, Info, RefreshCw } from 'lucide-react';
import { buttonClassName } from '@/components/ui';
import { usePageTitle } from '@/hooks/usePageTitle';
import { aiResultsCopy } from '@/data/aiResultsCopy';
import {
  parseInvestigationResultState,
  resultProfiles,
  resultsCopy,
} from '@/data/demoResults';
import {
  clearInvestigationSession,
  getInvestigationSession,
} from '@/lib/investigationSession';
import { AiMessageAnalysisResults } from '@/features/investigation-results/AiMessageAnalysisResults';
import {
  DetectedWarningIndicators,
  WhyThisAssessment,
} from '@/features/investigation-results/AnalysisBreakdown';
import {
  InvestigatedArtifact,
  ThreatIntelligenceMatches,
} from '@/features/investigation-results/EvidenceSummary';
import { InvestigationMetadata } from '@/features/investigation-results/InvestigationMetadata';
import { RecommendationsPanel } from '@/features/investigation-results/RecommendationsPanel';
import { ResultsActions } from '@/features/investigation-results/ResultsActions';
import { ResultsHeader } from '@/features/investigation-results/ResultsHeader';
import { RiskAssessment } from '@/features/investigation-results/RiskAssessment';

/**
 * Investigation Results screen (Phase 07; Phase 19 adds AI-generated message results).
 *
 * AI results are held only in in-memory session state and are cleared when this page unmounts
 * or the tab reloads; no raw message is placed in history state or URL parameters. URL, Phone,
 * and Email demo submissions remain synthetic previews; legacy route state is still parsed
 * defensively for backwards compatibility, but new submissions are transferred in memory.
 */
export default function InvestigationResultsPage() {
  usePageTitle(resultsCopy.title);

  const { id: routeId } = useParams<{ id: string }>();
  const location = useLocation();
  const clearTimerRef = useRef<number | null>(null);

  const session = routeId ? getInvestigationSession(routeId) : null;
  const aiResult = session?.kind === 'ai-message' ? session.result : null;
  const demoSubmission = session?.kind === 'demo' ? session.submission : null;
  const result = aiResult
    ? null
    : parseInvestigationResultState(demoSubmission ?? location.state, routeId ?? '');

  // Defer cleanup by a tick so React StrictMode's development setup→cleanup→setup cycle does
  // not discard the in-memory result, while a real unmount/route change still clears it.
  useEffect(() => {
    if (clearTimerRef.current !== null) {
      window.clearTimeout(clearTimerRef.current);
      clearTimerRef.current = null;
    }
    const idToClear = routeId;
    return () => {
      clearTimerRef.current = window.setTimeout(() => {
        clearTimerRef.current = null;
        if (idToClear) clearInvestigationSession(idToClear);
      }, 0);
    };
  }, [routeId]);

  const displayId = (routeId ?? '').trim() || 'Unknown';
  const copy = resultsCopy;
  const isAiRoute = displayId.startsWith('INV-AI-');

  if (aiResult) {
    const usedTranslatedAnalysis =
      aiResult.analysisInput === 'translated' && Boolean(aiResult.translation);
    return (
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-gutter-xl">
        <ResultsHeader
          investigationId={displayId}
          mode="message"
          modeLabel="Message"
          description={
            usedTranslatedAnalysis
              ? aiResultsCopy.pageDescriptionTranslated
              : aiResultsCopy.pageDescription
          }
          chipId="results-ai-chip"
          chipLabel={aiResultsCopy.headerChip}
          chipTitle="AI-generated analysis from Sarvam 105B via the ScamSaathi backend"
          statusText={aiResultsCopy.headerStatus}
          metaText={`${aiResultsCopy.headerMetaPrefix}${aiResult.metadata.model}${
            usedTranslatedAnalysis ? aiResultsCopy.headerTranslatedMetaSuffix : ''
          }`}
          metaIcon={Cpu}
        />

        <AiMessageAnalysisResults result={aiResult} />
      </div>
    );
  }

  const profile = result ? resultProfiles[result.artifactMode] : null;

  return (
    <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-gutter-xl">
      <ResultsHeader
        investigationId={displayId}
        mode={result?.artifactMode ?? null}
        modeLabel={profile?.modeLabel ?? null}
        actions={result ? <ResultsActions investigationId={result.investigationId} /> : undefined}
      />

      {result && profile ? (
        <>
          <div
            id="results-demo-notice"
            role="note"
            className="flex items-start gap-gutter-md rounded-lg border border-outline bg-surface-elevated px-gutter-lg py-gutter-md"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-on-surface" aria-hidden="true" />
            <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
              <span className="font-medium text-on-surface">{copy.demoNotice.lead}</span>{' '}
              {copy.demoNotice.body}
            </p>
          </div>

          <RiskAssessment profile={profile} />

          <div id="results-report-body" className="flex flex-col gap-gutter-xl">
            <InvestigatedArtifact result={result} />

            <DetectedWarningIndicators profile={profile} />

            <ThreatIntelligenceMatches />

            <div className="grid grid-cols-1 gap-gutter-xl border-t border-outline-subtle pt-gutter-lg lg:grid-cols-12">
              <WhyThisAssessment result={result} profile={profile} />
              <RecommendationsPanel />
            </div>

            <InvestigationMetadata result={result} profile={profile} />
          </div>
        </>
      ) : isAiRoute ? (
        <section
          aria-label={aiResultsCopy.unavailableHeading}
          className="flex flex-col items-center justify-center gap-gutter-sm rounded-lg border border-outline bg-surface-card px-6 py-16 text-center"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-outline bg-surface-elevated text-on-surface">
            <CircleAlert className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="font-title text-title-md text-on-surface">
            {aiResultsCopy.unavailableHeading}
          </h2>
          <p className="max-w-lg font-body text-body-sm leading-relaxed text-on-surface-variant">
            {aiResultsCopy.unavailableBody}
          </p>
          <Link
            to="/investigations/new"
            className={buttonClassName({
              variant: 'primary',
              size: 'md',
              className: 'mt-gutter-xs !px-gutter-md',
            })}
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{aiResultsCopy.unavailableCta}</span>
          </Link>
        </section>
      ) : (
        <section
          aria-label={copy.missing.ariaLabel}
          className="flex flex-col items-center justify-center gap-gutter-sm rounded-lg border border-outline bg-surface-card px-6 py-16 text-center"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-outline bg-surface-elevated text-on-surface">
            <CircleAlert className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="font-title text-title-md text-on-surface">{copy.missing.heading}</h2>
          <p className="max-w-lg font-body text-body-sm leading-relaxed text-on-surface-variant">
            {copy.missing.body}
          </p>
          <Link
            to="/investigations/new"
            className={buttonClassName({
              variant: 'primary',
              size: 'md',
              className: 'mt-gutter-xs !px-gutter-md',
            })}
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.missing.cta}</span>
          </Link>
        </section>
      )}
    </div>
  );
}

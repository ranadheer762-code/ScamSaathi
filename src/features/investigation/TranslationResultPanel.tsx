import { Copy } from 'lucide-react';
import { Button, useToast } from '@/components/ui';
import { translationCopy, mayuraLanguageLabel } from '@/data/translationCopy';
import { copyToClipboard } from '@/lib/clipboard';
import type { StoredTranslationResult } from '@/types/translation';

export type AnalysisInputSource = 'original' | 'translated';

export interface TranslationResultPanelProps {
  result: StoredTranslationResult;
  analysisInput: AnalysisInputSource;
  /** Disabled while a translation or analysis request is in progress. */
  disabled?: boolean;
  onAnalysisInputChange: (value: AnalysisInputSource) => void;
}

const radioLabelClass =
  'flex cursor-pointer items-start gap-2.5 rounded border border-outline bg-surface p-3 transition-colors duration-state-change hover:bg-surface-elevated max-lg:min-h-11';

/**
 * Displays the Mayura translation in two clearly separated sections (original vs translated)
 * with language metadata, an accuracy disclaimer, and an explicit choice of which text
 * Sarvam 105B should analyze. The original message is never overwritten by the translation.
 */
export function TranslationResultPanel({
  result,
  analysisInput,
  disabled = false,
  onAnalysisInputChange,
}: TranslationResultPanelProps) {
  const copy = translationCopy.result;
  const { toast } = useToast();

  async function handleCopyTranslation() {
    const copied = await copyToClipboard(result.translatedText);
    toast(copied ? copy.copiedToast : copy.copyFailedToast, copied ? undefined : { variant: 'error' });
  }

  return (
    <section
      id="translation-result"
      aria-labelledby="translation-result-heading"
      className="flex flex-col gap-3.5 rounded-md border border-outline bg-surface p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <h3
            id="translation-result-heading"
            className="font-title text-title-sm font-semibold text-on-surface"
          >
            {copy.heading}
          </h3>
          <span className="rounded-sm border border-outline bg-surface-elevated px-2 py-0.5 font-label text-label-sm text-on-surface-variant">
            {copy.tag}
          </span>
        </div>
        <Button
          id="copy-translation-btn"
          type="button"
          variant="secondary"
          size="sm"
          leftIcon={<Copy className="h-3.5 w-3.5 shrink-0 text-on-surface-variant" aria-hidden="true" />}
          onClick={handleCopyTranslation}
          className="max-lg:min-h-11"
        >
          {copy.copyLabel}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-1.5 rounded border border-outline-subtle bg-surface-elevated p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-label text-label-sm text-on-surface-variant">
              {copy.originalLabel}
            </h4>
            <span className="font-body text-body-sm text-on-surface-variant">
              {copy.originalBadge}
            </span>
          </div>
          <p
            id="translation-original-text"
            className="whitespace-pre-wrap break-words font-mono text-mono-sm leading-relaxed text-on-surface [overflow-wrap:anywhere]"
          >
            {result.originalText}
          </p>
        </div>

        <div className="flex min-w-0 flex-col gap-1.5 rounded border border-outline-subtle bg-surface-elevated p-3">
          <h4 className="font-label text-label-sm text-on-surface-variant">
            {copy.translatedLabel}
          </h4>
          <p
            id="translation-translated-text"
            className="whitespace-pre-wrap break-words font-body text-body-md leading-relaxed text-on-surface [overflow-wrap:anywhere]"
          >
            {result.translatedText}
          </p>
        </div>
      </div>

      <dl className="flex flex-wrap gap-x-5 gap-y-1 font-body text-body-sm text-on-surface-variant">
        <div className="min-w-0">
          <dt className="inline">{copy.sourceLabel}: </dt>
          <dd
            id="translation-result-source-language"
            className="inline font-medium text-on-surface"
          >
            {mayuraLanguageLabel(result.sourceLanguage)}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="inline">{copy.targetLabel}: </dt>
          <dd
            id="translation-result-target-language"
            className="inline font-medium text-on-surface"
          >
            {mayuraLanguageLabel(result.targetLanguage)}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="inline">{copy.modelLabel}: </dt>
          <dd className="inline font-mono text-mono-sm font-medium text-on-surface">
            {result.metadata.model}
          </dd>
        </div>
      </dl>

      <p
        id="translation-disclaimer"
        className="font-body text-body-sm leading-relaxed text-on-surface"
      >
        {copy.disclaimer}
      </p>
      <p
        id="translation-separation-note"
        className="font-body text-body-sm leading-relaxed text-on-surface-variant"
      >
        {copy.separationNote}
      </p>

      <fieldset
        id="analysis-input-choice"
        className="flex flex-col gap-2 rounded-md border border-outline bg-surface-elevated p-3"
      >
        <legend className="px-1 font-label text-label-sm font-semibold text-on-surface">
          {copy.analysisChoiceLegend}
        </legend>

        <label htmlFor="analysis-input-original" className={radioLabelClass}>
          <input
            id="analysis-input-original"
            type="radio"
            name="analysis-input-source"
            value="original"
            checked={analysisInput === 'original'}
            disabled={disabled}
            onChange={() => onAnalysisInputChange('original')}
            className="mt-0.5 h-4 w-4 shrink-0 border-outline text-primary focus:ring-primary disabled:cursor-not-allowed"
          />
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-label text-label-sm font-medium text-on-surface">
              {copy.analysisChoiceOriginalLabel}
            </span>
            <span className="font-body text-body-sm leading-relaxed text-on-surface-variant">
              {copy.analysisChoiceOriginalDescription}
            </span>
          </span>
        </label>

        <label htmlFor="analysis-input-translated" className={radioLabelClass}>
          <input
            id="analysis-input-translated"
            type="radio"
            name="analysis-input-source"
            value="translated"
            checked={analysisInput === 'translated'}
            disabled={disabled}
            onChange={() => onAnalysisInputChange('translated')}
            className="mt-0.5 h-4 w-4 shrink-0 border-outline text-primary focus:ring-primary disabled:cursor-not-allowed"
          />
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-label text-label-sm font-medium text-on-surface">
              {copy.analysisChoiceTranslatedLabel}
            </span>
            <span className="font-body text-body-sm leading-relaxed text-on-surface-variant">
              {copy.analysisChoiceTranslatedDescription}
            </span>
          </span>
        </label>
      </fieldset>

      {analysisInput === 'translated' ? (
        <p
          id="analysis-input-translated-note"
          className="rounded border border-outline bg-surface-elevated px-3 py-2 font-body text-body-sm leading-relaxed text-on-surface"
        >
          <span className="font-medium">{copy.translatedInputNoteLabel}</span>{' '}
          {copy.translatedInputNoteBody}
        </p>
      ) : null}
    </section>
  );
}

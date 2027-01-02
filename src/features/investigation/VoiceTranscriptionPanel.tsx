import { useState } from 'react';
import { Copy, Edit, FileText, Mic, RefreshCw, Trash2 } from 'lucide-react';
import { Button, Checkbox, useToast } from '@/components/ui';
import {
  SUPPORTED_AUDIO_EXTENSIONS,
  formatFileSize,
  transcriptionCopy,
  transcriptionLanguageLabel,
} from '@/data/transcriptionCopy';
import type { StoredAudioTranscription } from '@/types/transcription';
import type { TranslationErrorState } from '@/features/investigation/MessageTranslationPanel';

export interface VoiceTranscriptionPanelProps {
  /** Selected audio file (kept in memory only while the workflow is open). */
  file: File | null;
  /** Replaces the selected recording. */
  onFileChange: (file: File | null) => void;
  /** Explicit transcription consent. */
  consent: boolean;
  onConsentChange: (checked: boolean) => void;
  /** Transcription error state, if any. */
  error: TranslationErrorState | null;
  /** True while a transcription request is in flight. */
  transcribing: boolean;
  /** Raw machine-generated transcription result from Sarvam Saaras v4. */
  transcriptionResult: StoredAudioTranscription | null;
  /** User-confirmed transcript (may differ from the raw transcript after editing). */
  confirmedTranscript: string | null;
  /** Whether the user has explicitly confirmed the transcript. */
  transcriptConfirmed: boolean;
  /** Explicit analysis consent for sending the confirmed transcript to Sarvam 105B. */
  analysisConsent: boolean;
  onAnalysisConsentChange: (checked: boolean) => void;
  /** Analysis error state, if any. */
  analysisError: { message: string; requestId?: string } | null;
  /** True while an analysis request is in flight. */
  analysisSubmitting: boolean;
  /** Called when the user picks a new recording. */
  onRemoveRecording: () => void;
  /** Called when the user asks to transcribe the selected recording. */
  onTranscribe: () => void;
  /** Called when the user retries after a transcription error. */
  onRetryTranscribe: () => void;
  /** Called when the user confirms the transcript as analysis input. */
  onConfirmTranscript: (text: string) => void;
  /** Called when the user asks to analyse the confirmed transcript. */
  onAnalyzeConfirmedTranscript: () => void;
  /** Whether the user has chosen to analyse the confirmed transcript. */
  wantsTranscriptAnalysis: boolean;
  onTranscriptAnalysisChoiceChange: (value: 'analyze' | 'keep') => void;
}

const copy = transcriptionCopy.panel;
const consentCopy = transcriptionCopy.consent;
const resultCopy = transcriptionCopy.result;
const errorCopy = transcriptionCopy.error;

const audioAccept = SUPPORTED_AUDIO_EXTENSIONS.join(',');

/**
 * Optional voice transcription panel for Message mode.
 *
 * Transcription requires its own explicit consent, never runs automatically, keeps the
 * original recording unchanged, and never falls back to a fabricated or demonstration
 * transcript. Sarvam Saaras v4 converts speech to text only; it does not detect scams or
 * assign a risk classification.
 */
export function VoiceTranscriptionPanel({
  file,
  onFileChange,
  consent,
  onConsentChange,
  error,
  transcribing,
  transcriptionResult,
  confirmedTranscript,
  transcriptConfirmed,
  analysisConsent,
  onAnalysisConsentChange,
  analysisError,
  analysisSubmitting,
  onRemoveRecording,
  onTranscribe,
  onRetryTranscribe,
  onConfirmTranscript,
  onAnalyzeConfirmedTranscript,
  wantsTranscriptAnalysis,
  onTranscriptAnalysisChoiceChange,
}: VoiceTranscriptionPanelProps) {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState('');
  const locked = transcribing || analysisSubmitting;

  const displayTranscript = transcriptConfirmed
    ? confirmedTranscript ?? ''
    : transcriptionResult?.transcript ?? '';

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;
    if (
      !SUPPORTED_AUDIO_EXTENSIONS.includes(
        `.${file.name.split('.').pop()?.toLowerCase() ?? ''}`,
      )
    ) {
      toast('Unsupported audio format.', { variant: 'error' });
      return;
    }
    onFileChange(file);
  }

  function handleRemoveRecording() {
    setIsEditing(false);
    setEditText('');
    onRemoveRecording();
  }

  function handleConfirmTranscript() {
    const text = (editText || displayTranscript).trim();
    if (!text) return;
    onConfirmTranscript(text);
    setIsEditing(false);
  }

  return (
    <section
      id="transcription-panel"
      aria-labelledby="transcription-heading"
      className="flex flex-col gap-3.5 rounded-md border border-outline bg-surface-elevated p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <Mic className="h-4 w-4 shrink-0 text-on-surface" aria-hidden="true" />
        <h2 id="transcription-heading" className="font-title text-title-sm font-semibold text-on-surface">
          {copy.heading}
        </h2>
        <span className="rounded-sm border border-outline bg-surface px-2 py-0.5 font-label text-label-sm text-on-surface-variant">
          {copy.tag}
        </span>
      </div>

      <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
        {copy.description}
      </p>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="transcription-file-input"
          className="flex flex-col gap-2 rounded border border-outline bg-surface p-3 transition-colors duration-state-change hover:bg-surface-elevated max-lg:min-h-11"
        >
          <FileText className="h-4 w-4 shrink-0 text-on-surface-variant" aria-hidden="true" />
          <span id="transcription-file-label" className="font-label text-label-sm font-medium text-on-surface">
            {copy.fileLabel}
          </span>
          <span id="transcription-file-hint" className="font-body text-body-sm text-on-surface-variant">
            {copy.fileHint}
          </span>
          <input
            id="transcription-file-input"
            type="file"
            accept={audioAccept}
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>

        {file ? (
          <div className="flex flex-wrap items-center gap-3 rounded border border-outline bg-surface-elevated p-3">
            <div className="flex min-w-0 flex-col gap-1">
              <span className="font-label text-label-sm font-medium text-on-surface">
                {file.name}
              </span>
              <dl className="flex flex-wrap gap-x-4 gap-y-1 font-body text-body-sm text-on-surface-variant">
                <div className="min-w-0">
                  <dt className="inline font-label text-label-sm text-on-surface-variant">
                    {copy.sizeLabel}:
                  </dt>
                  <dd className="inline font-mono text-mono-sm text-on-surface">
                    {formatFileSize(file.size)}
                  </dd>
                </div>
              </dl>
            </div>
            <div className="flex shrink-0 flex-col gap-2">
              <Button
                id="remove-recording-btn"
                type="button"
                variant="outline"
                size="sm"
                onClick={handleRemoveRecording}
                disabled={locked}
                className="max-lg:min-h-11"
              >
                <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {copy.removeLabel}
              </Button>
              <Button
                id="replace-recording-btn"
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => document.getElementById('transcription-file-input')?.click()}
                disabled={locked}
                className="max-lg:min-h-11"
              >
                <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {copy.replaceLabel}
              </Button>
            </div>
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-2 font-body text-body-sm leading-relaxed text-on-surface-variant">
        <div id="transcription-consent-explanation" className="flex flex-col gap-2">
          {consentCopy.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <Checkbox
          id="transcription-consent-checkbox"
          variant="boxed"
          align="start"
          checked={consent}
          disabled={locked}
          onChange={(event) => onConsentChange(event.target.checked)}
          aria-describedby={
            error ? 'transcription-consent-error' : 'transcription-consent-explanation'
          }
          aria-invalid={error ? true : undefined}
          label={consentCopy.checkboxLabel}
          containerClassName="max-lg:[&>label]:min-h-11"
        />
        {error ? (
          <p
            id="transcription-consent-error"
            role="alert"
            className="font-body text-body-sm text-on-surface"
          >
            {error.message}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          id="transcribe-audio-btn"
          type="button"
          variant="secondary"
          size="md"
          loading={transcribing}
          loadingText={copy.transcribingLabel}
          leftIcon={<Mic className="h-4 w-4 shrink-0" aria-hidden="true" />}
          onClick={onTranscribe}
          disabled={!file || !consent || analysisSubmitting}
          className="max-lg:min-h-11 max-sm:h-auto max-sm:max-w-full max-sm:whitespace-normal max-sm:py-2.5 max-sm:text-center"
        >
          {transcribing ? copy.transcribingLabel : copy.consentLabel}
        </Button>
      </div>

      <div role="status" aria-live="polite" className="sr-only">
        {transcribing ? copy.transcribingAnnouncement : ''}
      </div>

      {error ? (
        <div
          id="transcription-error"
          role="alert"
          className="flex flex-col justify-between gap-4 rounded-md border border-primary/40 bg-surface p-4 sm:flex-row sm:items-start"
        >
          <div className="flex min-w-0 items-start gap-3">
            <span className="h-4 w-4 shrink-0 text-on-surface" aria-hidden="true" />
            <div className="flex min-w-0 flex-col gap-1.5">
              <h3 className="font-title text-title-sm font-semibold text-on-surface">
                {errorCopy.heading}
              </h3>
              <p
                id="transcription-error-message"
                className="break-words font-body text-body-sm leading-relaxed text-on-surface [overflow-wrap:anywhere]"
              >
                {error.message}
              </p>
              {error.requestId ? (
                <p className="break-all font-body text-body-sm text-on-surface-variant">
                  {errorCopy.referencePrefix}
                  <span className="font-mono text-mono-sm">{error.requestId}</span>
                </p>
              ) : null}
              <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
                {errorCopy.noFallbackNote}
              </p>
            </div>
          </div>
          <Button
            id="transcription-retry-btn"
            type="button"
            variant="secondary"
            size="md"
            loading={transcribing}
            loadingText={errorCopy.retryingLabel}
            leftIcon={<RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />}
            onClick={onRetryTranscribe}
            disabled={analysisSubmitting}
            className="shrink-0 max-lg:min-h-11"
          >
            {errorCopy.retryLabel}
          </Button>
        </div>
      ) : null}

      {transcriptionResult ? (
        <TranscriptionResultDisplay
          result={transcriptionResult}
          confirmedTranscript={confirmedTranscript ?? ''}
          transcriptConfirmed={transcriptConfirmed}
          isEditing={isEditing}
          editText={editText}
          onEditTextChange={setEditText}
          onConfirmTranscript={handleConfirmTranscript}
          onStartEdit={() => {
            setEditText(displayTranscript);
            setIsEditing(true);
          }}
          onRemoveRecording={handleRemoveRecording}
          onReTranscribe={onRetryTranscribe}
        />
      ) : null}

      {transcriptConfirmed && confirmedTranscript ? (
        <TranscriptionAnalysisChoice
          confirmedTranscript={confirmedTranscript}
          analysisConsent={analysisConsent}
          onAnalysisConsentChange={onAnalysisConsentChange}
          analysisError={analysisError}
          analysisSubmitting={analysisSubmitting}
          onAnalyzeConfirmedTranscript={onAnalyzeConfirmedTranscript}
          disabled={analysisSubmitting}
          choice={wantsTranscriptAnalysis ? 'analyze' : 'keep'}
          onChoiceChange={onTranscriptAnalysisChoiceChange}
        />
      ) : null}
    </section>
  );
}

function TranscriptionResultDisplay(props: {
  result: StoredAudioTranscription;
  confirmedTranscript: string;
  transcriptConfirmed: boolean;
  isEditing: boolean;
  editText: string;
  onEditTextChange: (text: string) => void;
  onConfirmTranscript: (text: string) => void;
  onStartEdit: () => void;
  onRemoveRecording: () => void;
  onReTranscribe: () => void;
}) {
  const {
    result,
    confirmedTranscript,
    transcriptConfirmed,
    isEditing,
    editText,
    onEditTextChange,
    onConfirmTranscript,
    onStartEdit,
    onRemoveRecording,
    onReTranscribe,
  } = props;
  const { toast } = useToast();
  const displayTranscript = transcriptConfirmed ? confirmedTranscript : result.transcript;

  return (
    <section
      id="transcription-result"
      aria-labelledby="transcription-result-heading"
      className="flex flex-col gap-3.5 rounded-md border border-outline bg-surface p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <h3
            id="transcription-result-heading"
            className="font-title text-title-sm font-semibold text-on-surface"
          >
            {resultCopy.heading}
          </h3>
          <span className="rounded-sm border border-outline bg-surface-elevated px-2 py-0.5 font-label text-label-sm text-on-surface-variant">
            {resultCopy.tag}
          </span>
        </div>
        <Button
          id="copy-transcript-btn"
          type="button"
          variant="secondary"
          size="sm"
          leftIcon={<Copy className="h-3.5 w-3.5 shrink-0 text-on-surface-variant" aria-hidden="true" />}
          onClick={() => {
            void navigator.clipboard?.writeText(displayTranscript).then(() =>
              toast('Transcript copied to clipboard.'),
            );
          }}
          className="max-lg:min-h-11"
        >
          {resultCopy.copyLabel}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-1.5 rounded border border-outline-subtle bg-surface-elevated p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-label text-label-sm text-on-surface-variant">
              {resultCopy.originalLabel}
            </h4>
            <span className="font-body text-body-sm text-on-surface-variant">
              {resultCopy.transcriptBadge}
            </span>
          </div>
          <p
            id="transcription-original-text"
            className="whitespace-pre-wrap break-words font-mono text-mono-sm leading-relaxed text-on-surface [overflow-wrap:anywhere]"
          >
            {result.transcript}
          </p>
        </div>

        <div className="flex min-w-0 flex-col gap-1.5 rounded border border-outline-subtle bg-surface-elevated p-3">
          <h4 className="font-label text-label-sm text-on-surface-variant">
            {resultCopy.confirmedLabel}
          </h4>
          {isEditing ? (
            <textarea
              id="transcription-edit-text"
              value={editText}
              onChange={(event) => onEditTextChange(event.target.value)}
              rows={6}
              className="w-full resize-y rounded border border-outline bg-surface p-3 font-body text-body-sm text-on-surface placeholder-on-surface-variant transition-colors duration-state-change focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              autoFocus
            />
          ) : (
            <p
              id="transcription-confirmed-text"
              className="whitespace-pre-wrap break-words font-body text-body-sm leading-relaxed text-on-surface [overflow-wrap:anywhere]"
            >
              {displayTranscript}
            </p>
          )}
        </div>
      </div>

      <dl className="flex flex-wrap gap-x-5 gap-y-1 font-body text-body-sm text-on-surface-variant">
        <div className="min-w-0">
          <dt className="inline">{resultCopy.sourceLabel}: </dt>
          <dd className="inline font-mono text-mono-sm font-medium text-on-surface">
            {transcriptionLanguageLabel(result)}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="inline">{resultCopy.modelLabel}: </dt>
          <dd className="inline font-mono text-mono-sm font-medium text-on-surface">
            {result.model}
          </dd>
        </div>
      </dl>

      <p
        id="transcription-disclaimer"
        className="font-body text-body-sm leading-relaxed text-on-surface"
      >
        {resultCopy.disclaimer}
      </p>

      <div className="flex flex-wrap items-center gap-2.5">
        {!transcriptConfirmed ? (
          <>
            <Button
              id="edit-transcript-btn"
              type="button"
              variant="outline"
              size="sm"
              onClick={onStartEdit}
              leftIcon={<Edit className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
              className="max-lg:min-h-11"
            >
              {resultCopy.editLabel}
            </Button>
            <Button
              id="confirm-transcript-btn"
              type="button"
              variant="primary"
              size="sm"
              onClick={() => onConfirmTranscript(editText || displayTranscript)}
              className="max-lg:min-h-11"
            >
              {resultCopy.confirmLabel}
            </Button>
          </>
        ) : (
          <Button
            id="remove-recording-btn"
            type="button"
            variant="outline"
            size="sm"
            onClick={onRemoveRecording}
            className="max-lg:min-h-11"
          >
            {resultCopy.removeRecordingLabel}
          </Button>
        )}
        <Button
          id="re-transcribe-btn"
          type="button"
          variant="secondary"
          size="sm"
          onClick={onReTranscribe}
          className="max-lg:min-h-11"
        >
          {resultCopy.reTranscribeLabel}
        </Button>
      </div>
    </section>
  );
}

function TranscriptionAnalysisChoice({
  analysisConsent,
  onAnalysisConsentChange,
  analysisError,
  analysisSubmitting,
  onAnalyzeConfirmedTranscript,
  disabled,
  choice,
  onChoiceChange,
}: {
  confirmedTranscript: string;
  analysisConsent: boolean;
  onAnalysisConsentChange: (checked: boolean) => void;
  analysisError: { message: string; requestId?: string } | null;
  analysisSubmitting: boolean;
  onAnalyzeConfirmedTranscript: () => void;
  disabled: boolean;
  choice: 'analyze' | 'keep';
  onChoiceChange: (value: 'analyze' | 'keep') => void;
}) {
  const copy = transcriptionCopy.result;

  return (
    <section
      id="transcription-analysis-choice"
      aria-labelledby="transcription-analysis-choice-heading"
      className="flex flex-col gap-3.5 rounded-md border border-outline bg-surface-elevated p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3
          id="transcription-analysis-choice-heading"
          className="font-title text-title-sm font-semibold text-on-surface"
        >
          {copy.analysisChoiceLegend}
        </h3>
      </div>

      <div className="flex flex-col gap-2">
        <label
          id="transcription-choice-analyze"
          className="flex cursor-pointer items-start gap-2.5 rounded border border-outline bg-surface p-3 transition-colors duration-state-change hover:bg-surface-elevated max-lg:min-h-11"
        >
          <input
            type="radio"
            name="transcription-analysis-choice"
            value="analyze"
            checked={choice === 'analyze'}
            onChange={() => onChoiceChange('analyze')}
            disabled={disabled}
            className="mt-0.5 h-4 w-4 shrink-0 border-outline text-primary focus:ring-primary disabled:cursor-not-allowed"
          />
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-label text-label-sm font-medium text-on-surface">
              {copy.analysisChoiceAnalyzeLabel}
            </span>
            <span className="font-body text-body-sm leading-relaxed text-on-surface-variant">
              {copy.analysisChoiceAnalyzeDescription}
            </span>
          </span>
        </label>

        <label
          id="transcription-choice-keep"
          className="flex cursor-pointer items-start gap-2.5 rounded border border-outline bg-surface p-3 transition-colors duration-state-change hover:bg-surface-elevated max-lg:min-h-11"
        >
          <input
            type="radio"
            name="transcription-analysis-choice"
            value="keep"
            checked={choice === 'keep'}
            onChange={() => onChoiceChange('keep')}
            disabled={disabled}
            className="mt-0.5 h-4 w-4 shrink-0 border-outline text-primary focus:ring-primary disabled:cursor-not-allowed"
          />
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-label text-label-sm font-medium text-on-surface">
              {copy.analysisChoiceKeepLabel}
            </span>
            <span className="font-body text-body-sm leading-relaxed text-on-surface-variant">
              {copy.analysisChoiceKeepDescription}
            </span>
          </span>
        </label>
      </div>

      {choice === 'analyze' ? (
        <>
          <p id="transcription-analysis-input-note" className="font-body text-body-sm leading-relaxed text-on-surface">
            <span className="font-medium">{copy.analysisInputNoteLabel}</span>{' '}
            {copy.analysisInputNoteBody}
          </p>

          <div className="flex flex-col gap-2 font-body text-body-sm leading-relaxed text-on-surface-variant">
            <div id="transcription-analysis-consent-explanation" className="flex flex-col gap-2">
              <p>
                'Your confirmed transcript will be sent to Sarvam 105B through the ScamSaathi backend for AI analysis.'
              </p>
              <p>
                'Sarvam 105B is an external service and processes the transcript under its own terms and data-retention settings. The result is AI-generated analytical assistance. It may be wrong or incomplete, is not verified intelligence or proof of fraud, and does not assign a final risk classification.'
              </p>
              <p>
                'ScamSaathi does not store your transcript or AI result. They stay in this browser tab memory only and are cleared when you leave the results or reload.'
              </p>
            </div>
            <Checkbox
              id="transcription-analysis-consent-checkbox"
              variant="boxed"
              align="start"
              checked={analysisConsent}
              disabled={disabled}
              onChange={(event) => onAnalysisConsentChange(event.target.checked)}
              label={
                'I understand and consent to sending the confirmed transcript to Sarvam 105B for analysis'
              }
              containerClassName="max-lg:[&>label]:min-h-11"
            />
            {analysisError ? (
              <p
                id="transcription-analysis-consent-error"
                role="alert"
                className="font-body text-body-sm text-on-surface"
              >
                {analysisError.message}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              id="analyze-confirmed-transcript-btn"
              type="button"
              variant="primary"
              size="md"
              loading={analysisSubmitting}
              loadingText="Analyzing transcript with Sarvam 105B..."
              leftIcon={<Mic className="h-4 w-4 shrink-0" aria-hidden="true" />}
              onClick={onAnalyzeConfirmedTranscript}
              disabled={!analysisConsent || analysisSubmitting}
              className="max-lg:min-h-11"
            >
              {copy.analysisChoiceAnalyzeLabel}
            </Button>
          </div>

          {analysisError ? (
            <div
              id="transcription-analysis-error"
              role="alert"
              className="flex flex-col justify-between gap-4 rounded-md border border-primary/40 bg-surface p-4 sm:flex-row sm:items-start"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className="h-4 w-4 shrink-0 text-on-surface" aria-hidden="true" />
                <div className="flex min-w-0 flex-col gap-1.5">
                  <h3 className="font-title text-title-sm font-semibold text-on-surface">
                    AI analysis could not be completed
                  </h3>
                  <p
                    id="transcription-analysis-error-message"
                    className="break-words font-body text-body-sm leading-relaxed text-on-surface [overflow-wrap:anywhere]"
                  >
                    {analysisError.message}
                  </p>
                  {analysisError.requestId ? (
                    <p className="break-all font-body text-body-sm text-on-surface-variant">
                      Reference: <span className="font-mono text-mono-sm">{analysisError.requestId}</span>
                    </p>
                  ) : null}
                  <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
                    Your confirmed transcript was not changed and no demo result was substituted. You can retry manually.
                  </p>
                </div>
              </div>
              <Button
                id="transcription-analysis-retry-btn"
                type="button"
                variant="secondary"
                size="md"
                loading={analysisSubmitting}
                loadingText="Retrying..."
                leftIcon={<RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />}
                onClick={onAnalyzeConfirmedTranscript}
                disabled={!analysisConsent}
                className="shrink-0 max-lg:min-h-11"
              >
                Try Again
              </Button>
            </div>
          ) : null}
        </>
      ) : null}
    </section>
  );
}

import { useEffect, useState } from 'react';
import {
  Copy,
  Edit,
  FileText,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { Button, Checkbox, useToast } from '@/components/ui';
import {
  documentCopy,
  documentContentTypeLabel,
  formatFileSize,
  SUPPORTED_DOCUMENT_EXTENSIONS,
  type DocumentContentType,
} from '@/data/documentCopy';
import type { DocumentJobStatus, DocumentResult } from '@/types/document';
import {
  pollDocumentStatus,
  getDocumentResults,
  DocumentClientError,
  DOCUMENT_POLL_INTERVAL_MS,
} from '@/lib/documentClient';

export interface DocumentParsePanelProps {
  /** Selected document file (kept in memory only while the workflow is open). */
  file: File | null;
  /** Replaces the selected document. */
  onFileChange: (file: File | null) => void;
  /** Explicit document-parsing consent. */
  consent: boolean;
  onConsentChange: (checked: boolean) => void;
  /** Document content type selection. */
  contentType: DocumentContentType;
  onContentTypeChange: (value: DocumentContentType) => void;
  /** Document parse error state, if any. */
  error: { message: string; requestId?: string; retryable: boolean } | null;
  /** True while a document request is in flight. */
  parsing: boolean;
  /** Current job id after submission. */
  jobId: string | null;
  /** Current job status. */
  jobStatus: DocumentJobStatus | null;
  /** Parsed document content, available after a terminal status. */
  parsed: DocumentResult | null;
  /** User-edited document text. */
  editedText: string | null;
  /** Whether the user has explicitly confirmed the text as evidence. */
  textConfirmed: boolean;
  /** Explicit 105B analysis consent for sending the confirmed text. */
  analysisConsent: boolean;
  onAnalysisConsentChange: (checked: boolean) => void;
  /** Analysis error state, if any. */
  analysisError: { message: string; requestId?: string } | null;
  /** True while an analysis request is in flight. */
  analyzing: boolean;
  /** Called when the user picks a new document. */
  onRemoveDocument: () => void;
  /** Called when the user asks to parse the selected document. */
  onParseDocument: () => void;
  /** Called when the user retries after a parse error. */
  onRetryParse: () => void;
  /** Called when the user confirms the extracted text as evidence. */
  onConfirmText: (text: string) => void;
  /** Called when the user asks to analyse the confirmed text. */
  onAnalyzeConfirmedText: () => void;
  /** Whether the user has chosen to analyse the confirmed text. */
  wantsTextAnalysisChoice: boolean;
  onTextAnalysisChoiceChange: (value: 'analyze' | 'keep') => void;
}

const copy = documentCopy.panel;
const consentCopy = documentCopy.consent;
const resultCopy = documentCopy.result;
const errorCopy = documentCopy.error;

const documentAccept = SUPPORTED_DOCUMENT_EXTENSIONS.join(',');

/**
 * Optional document parsing panel for Message mode.
 *
 * Parsing requires its own explicit consent, never runs automatically, keeps the
 * original document unchanged, and never falls back to a fabricated or demonstration
 * extraction. Sarvam Vision extracts document text and structure only; it does not
 * detect scams or assign a risk classification.
 */
export function DocumentParsePanel({
  file,
  onFileChange,
  consent,
  onConsentChange,
  contentType,
  onContentTypeChange,
  error,
  parsing,
  jobId,
  jobStatus,
  parsed,
  editedText,
  textConfirmed,
  analysisConsent,
  onAnalysisConsentChange,
  analysisError,
  analyzing,
  onRemoveDocument,
  onParseDocument,
  onRetryParse,
  onConfirmText,
  onAnalyzeConfirmedText,
  wantsTextAnalysisChoice,
  onTextAnalysisChoiceChange,
}: DocumentParsePanelProps) {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState('');
  const [pollAbort, setPollAbort] = useState<AbortController | null>(null);
  const locked = parsing || analyzing;

  const terminalStatuses: DocumentJobStatus[] = [
    'completed',
    'partially_completed',
    'failed',
    'rejected',
  ];

  const displayText = textConfirmed
    ? editedText ?? ''
    : parsed?.pages
      ?.map((page) => page.blocks.map((b) => b.text ?? '').join('\n'))
      .join('\n\n--- Page Break ---\n\n') ?? '';

  useEffect(() => {
    // Start polling when a job is submitted and not yet terminal.
    if (jobId && !terminalStatuses.includes(jobStatus ?? 'pending')) {
      const controller = new AbortController();
      setPollAbort(controller);

      void pollDocumentStatus(jobId, {
        signal: controller.signal,
        intervalMs: DOCUMENT_POLL_INTERVAL_MS,
        onStatus: () => {
          // The page-level status is handled by the parent via the stored jobStatus.
        },
      }).then(() => {
        if (controller.signal.aborted) return;
        setPollAbort(null);
        // Fetch results after terminal status.
        void getDocumentResults(jobId, { signal: controller.signal }).then(() => {
          if (controller.signal.aborted) return;
          setPollAbort(null);
        }).catch((err) => {
          if (controller.signal.aborted) return;
          setPollAbort(null);
          if (err instanceof DocumentClientError && err.code === 'REQUEST_CANCELLED') return;
        });
      }).catch((err) => {
        if (controller.signal.aborted) return;
        setPollAbort(null);
        if (err instanceof DocumentClientError && err.code === 'REQUEST_CANCELLED') return;
      });
    }

    return () => {
      pollAbort?.abort();
    };
  }, [jobId, jobStatus]);

  const isTerminal = terminalStatuses.includes(jobStatus ?? 'pending');

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0] ?? null;
    if (!selectedFile) return;
    if (
      !SUPPORTED_DOCUMENT_EXTENSIONS.includes(
        `.${selectedFile.name.split('.').pop()?.toLowerCase() ?? ''}`,
      )
    ) {
      toast('Unsupported document format.', { variant: 'error' });
      return;
    }
    onFileChange(selectedFile);
  }

  function handleRemoveDocument() {
    setIsEditing(false);
    setEditText('');
    pollAbort?.abort();
    setPollAbort(null);
    onRemoveDocument();
  }

  function handleConfirmText() {
    const text = (editText || displayText).trim();
    if (!text) return;
    onConfirmText(text);
    setIsEditing(false);
  }

  function handleEditTextChange(value: string) {
    setEditText(value);
  }

  return (
    <section
      id="document-parse-panel"
      aria-labelledby="document-parse-heading"
      className="flex flex-col gap-3.5 rounded-md border border-outline bg-surface-elevated p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <FileText className="h-4 w-4 shrink-0 text-on-surface" aria-hidden="true" />
        <h2 id="document-parse-heading" className="font-title text-title-sm font-semibold text-on-surface">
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
          htmlFor="document-file-input"
          className="flex flex-col gap-2 rounded border border-outline bg-surface p-3 transition-colors duration-state-change hover:bg-surface-elevated max-lg:min-h-11"
        >
          <FileText className="h-4 w-4 shrink-0 text-on-surface-variant" aria-hidden="true" />
          <span id="document-file-label" className="font-label text-label-sm font-medium text-on-surface">
            {copy.fileLabel}
          </span>
          <span id="document-file-hint" className="font-body text-body-sm text-on-surface-variant">
            {copy.fileHint}
          </span>
          <input
            id="document-file-input"
            type="file"
            accept={documentAccept}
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
                <div className="min-w-0">
                  <dt className="inline font-label text-label-sm text-on-surface-variant">
                    {copy.typeLabel}:
                  </dt>
                  <dd className="inline font-mono text-mono-sm text-on-surface">
                    {file.type || '—'}
                  </dd>
                </div>
              </dl>
            </div>
            <div className="flex shrink-0 flex-col gap-2">
              <Button
                id="remove-document-btn"
                type="button"
                variant="outline"
                size="sm"
                onClick={handleRemoveDocument}
                disabled={locked}
                className="max-lg:min-h-11"
              >
                <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {copy.removeLabel}
              </Button>
              <Button
                id="replace-document-btn"
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => document.getElementById('document-file-input')?.click()}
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
        <div id="document-parse-consent-explanation" className="flex flex-col gap-2">
          {consentCopy.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          <label
            id="document-content-type-label"
            className="font-label text-label-sm font-medium text-on-surface"
          >
            {copy.contentTypeLabel}
          </label>
          <div className="flex flex-wrap gap-2">
            {(['printed', 'handwritten', 'mixed'] as const).map((value) => (
              <label
                key={value}
                className="flex cursor-pointer items-start gap-2 rounded border border-outline bg-surface p-2 transition-colors duration-state-change hover:bg-surface-elevated"
              >
                <input
                  type="radio"
                  name="document-content-type"
                  value={value}
                  checked={contentType === value}
                  onChange={() => onContentTypeChange(value)}
                  disabled={locked}
                  className="mt-0.5 h-4 w-4 shrink-0 border-outline text-primary focus:ring-primary disabled:cursor-not-allowed"
                />
                <span className="font-body text-body-sm text-on-surface">
                  {documentContentTypeLabel(value)}
                </span>
              </label>
            ))}
          </div>
          <p id="document-content-type-hint" className="font-body text-body-sm text-on-surface-variant">
            {copy.contentTypeHint}
          </p>
        </div>
        <Checkbox
          id="document-parse-consent-checkbox"
          variant="boxed"
          align="start"
          checked={consent}
          disabled={locked}
          onChange={(event) => onConsentChange(event.target.checked)}
          aria-describedby={
            error ? 'document-parse-consent-error' : 'document-parse-consent-explanation'
          }
          aria-invalid={error ? true : undefined}
          label={consentCopy.checkboxLabel}
          containerClassName="max-lg:[&>label]:min-h-11"
        />
        {error ? (
          <p
            id="document-parse-consent-error"
            role="alert"
            className="font-body text-body-sm text-on-surface"
          >
            {error.message}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          id="parse-document-btn"
          type="button"
          variant="secondary"
          size="md"
          loading={parsing}
          loadingText={copy.parsingLabel}
          leftIcon={<FileText className="h-4 w-4 shrink-0" aria-hidden="true" />}
          onClick={onParseDocument}
          disabled={!file || !consent || analyzing}
          className="max-lg:min-h-11"
        >
          {copy.parsingLabel}
        </Button>
      </div>

      <div role="status" aria-live="polite" className="sr-only">
        {parsing ? copy.parsingAnnouncement : ''}
      </div>

      {error ? (
        <div
          id="document-parse-error"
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
                id="document-parse-error-message"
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
            id="document-parse-retry-btn"
            type="button"
            variant="secondary"
            size="md"
            loading={parsing}
            loadingText={errorCopy.retryingLabel}
            leftIcon={<RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />}
            onClick={onRetryParse}
            disabled={analyzing}
            className="shrink-0 max-lg:min-h-11"
          >
            {errorCopy.retryLabel}
          </Button>
        </div>
      ) : null}

      {isTerminal && parsed ? (
        <DocumentResultDisplay
          result={parsed}
          editedText={editedText ?? ''}
          isEditing={isEditing}
          onEditTextChange={handleEditTextChange}
          onConfirmText={handleConfirmText}
          onStartEdit={() => {
            setEditText(displayText);
            setIsEditing(true);
          }}
          onRemoveDocument={handleRemoveDocument}
          onReParse={onRetryParse}
        />
      ) : null}

      {textConfirmed && editedText ? (
        <DocumentAnalysisChoice
          confirmedText={editedText}
          analysisConsent={analysisConsent}
          onAnalysisConsentChange={onAnalysisConsentChange}
          analysisError={analysisError}
          analysisSubmitting={analyzing}
          onAnalyzeConfirmedText={onAnalyzeConfirmedText}
          disabled={analyzing}
          choice={wantsTextAnalysisChoice ? 'analyze' : 'keep'}
          onChoiceChange={onTextAnalysisChoiceChange}
        />
      ) : null}
    </section>
  );
}

function DocumentResultDisplay(props: {
  result: DocumentResult;
  editedText: string;
  isEditing: boolean;
  onEditTextChange: (text: string) => void;
  onConfirmText: (text: string) => void;
  onStartEdit: () => void;
  onRemoveDocument: () => void;
  onReParse: () => void;
}) {
  const {
    result,
    editedText,
    isEditing,
    onEditTextChange,
    onConfirmText,
    onStartEdit,
    onRemoveDocument,
    onReParse,
  } = props;
  const { toast } = useToast();

  const allText = result.pages
    .map((page) => page.blocks.map((b) => b.text ?? '').join('\n'))
    .join('\n\n--- Page Break ---\n\n');

  return (
    <section
      id="document-parse-result"
      aria-labelledby="document-parse-result-heading"
      className="flex flex-col gap-3.5 rounded-md border border-outline bg-surface p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <h3
            id="document-parse-result-heading"
            className="font-title text-title-sm font-semibold text-on-surface"
          >
            {resultCopy.heading}
          </h3>
          <span className="rounded-sm border border-outline bg-surface-elevated px-2 py-0.5 font-label text-label-sm text-on-surface-variant">
            {resultCopy.tag}
          </span>
        </div>
        <Button
          id="copy-extracted-text-btn"
          type="button"
          variant="secondary"
          size="sm"
          leftIcon={<Copy className="h-3.5 w-3.5 shrink-0 text-on-surface-variant" aria-hidden="true" />}
          onClick={() => {
            void navigator.clipboard?.writeText(allText).then(() =>
              toast('Extracted text copied to clipboard.'),
            );
          }}
          className="max-lg:min-h-11"
        >
          {resultCopy.copyLabel}
        </Button>
      </div>

      <p
        id="document-parse-disclaimer"
        className="font-body text-body-sm leading-relaxed text-on-surface"
      >
        {resultCopy.disclaimer}
      </p>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-1.5 rounded border border-outline-subtle bg-surface-elevated p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-label text-label-sm text-on-surface-variant">
              {resultCopy.contentLabel}
            </h4>
            <span className="font-body text-body-sm text-on-surface-variant">
              {resultCopy.contentBadge}
            </span>
          </div>
          {isEditing ? (
            <textarea
              id="document-edit-text"
              value={editedText}
              onChange={(event) => onEditTextChange(event.target.value)}
              rows={10}
              className="w-full resize-y rounded border border-outline bg-surface p-3 font-body text-body-sm text-on-surface placeholder-on-surface-variant transition-colors duration-state-change focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              autoFocus
            />
          ) : (
            <div
              id="document-extracted-text"
              className="whitespace-pre-wrap break-words font-body text-body-sm leading-relaxed text-on-surface [overflow-wrap:anywhere] max-h-[400px] overflow-y-auto"
            >
              {result.pages.map((page) => (
                <div key={page.pageNum ?? 0} className="mb-4">
                  {page.pageNum != null && (
                    <p className="font-label text-label-sm text-on-surface-variant mb-1">
                      {resultCopy.pageLabel} {page.pageNum}
                    </p>
                  )}
                  {page.blocks.map((block) => (
                    <div
                      key={block.blockId}
                      className="mb-2 whitespace-pre-wrap break-words"
                    >
                      {escapeHtml(block.text ?? '')}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-1.5 rounded border border-outline-subtle bg-surface-elevated p-3">
          <h4 className="font-label text-label-sm text-on-surface-variant">
            {resultCopy.confirmLabel.replace('Confirm', 'Confirmed')}
          </h4>
          {isEditing ? (
            <p className="font-body text-body-sm text-on-surface-variant">
              Edit the text above, then confirm.
            </p>
          ) : (
            <p
              id="document-confirmed-text"
              className="whitespace-pre-wrap break-words font-body text-body-sm leading-relaxed text-on-surface [overflow-wrap:anywhere]"
            >
              {editedText || allText}
            </p>
          )}
        </div>
      </div>

      <dl className="flex flex-wrap gap-x-5 gap-y-1 font-body text-body-sm text-on-surface-variant">
        <div className="min-w-0">
          <dt className="inline">{resultCopy.modelLabel}: </dt>
          <dd className="inline font-mono text-mono-sm font-medium text-on-surface">
            sarvam-vision-v1
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="inline">{resultCopy.pageCountLabel}: </dt>
          <dd className="inline font-mono text-mono-sm font-medium text-on-surface">
            {result.pages.length}
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap items-center gap-2.5">
        {!isEditing ? (
          <>
            <Button
              id="edit-extracted-text-btn"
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
              id="confirm-extracted-text-btn"
              type="button"
              variant="primary"
              size="sm"
              onClick={() => onConfirmText(editedText || allText)}
              className="max-lg:min-h-11"
            >
              {resultCopy.confirmLabel}
            </Button>
          </>
        ) : (
          <Button
            id="remove-document-btn"
            type="button"
            variant="outline"
            size="sm"
            onClick={onRemoveDocument}
            className="max-lg:min-h-11"
          >
            {resultCopy.removeDocumentLabel}
          </Button>
        )}
        <Button
          id="re-parse-document-btn"
          type="button"
          variant="secondary"
          size="sm"
          onClick={onReParse}
          className="max-lg:min-h-11"
        >
          {resultCopy.reParseLabel}
        </Button>
      </div>
    </section>
  );
}

/** Escapes HTML so extracted table markup is never rendered as executable HTML. */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function DocumentAnalysisChoice(props: {
  confirmedText: string;
  analysisConsent: boolean;
  onAnalysisConsentChange: (checked: boolean) => void;
  analysisError: { message: string; requestId?: string } | null;
  analysisSubmitting: boolean;
  onAnalyzeConfirmedText: () => void;
  disabled: boolean;
  choice: 'analyze' | 'keep';
  onChoiceChange: (value: 'analyze' | 'keep') => void;
}) {
  const {
    analysisConsent,
    onAnalysisConsentChange,
    analysisError,
    analysisSubmitting,
    onAnalyzeConfirmedText,
    disabled,
    choice,
    onChoiceChange,
  } = props;
  const copy = documentCopy.result;

  return (
    <section
      id="document-analysis-choice"
      aria-labelledby="document-analysis-choice-heading"
      className="flex flex-col gap-3.5 rounded-md border border-outline bg-surface-elevated p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3
          id="document-analysis-choice-heading"
          className="font-title text-title-sm font-semibold text-on-surface"
        >
          {copy.analysisChoiceLegend}
        </h3>
      </div>

      <div className="flex flex-col gap-2">
        <label
          id="document-choice-analyze"
          className="flex cursor-pointer items-start gap-2.5 rounded border border-outline bg-surface p-3 transition-colors duration-state-change hover:bg-surface-elevated max-lg:min-h-11"
        >
          <input
            type="radio"
            name="document-analysis-choice"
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
          id="document-choice-keep"
          className="flex cursor-pointer items-start gap-2.5 rounded border border-outline bg-surface p-3 transition-colors duration-state-change hover:bg-surface-elevated max-lg:min-h-11"
        >
          <input
            type="radio"
            name="document-analysis-choice"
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
          <p id="document-analysis-input-note" className="font-body text-body-sm leading-relaxed text-on-surface">
            <span className="font-medium">{copy.analysisInputNoteLabel}</span>{' '}
            {copy.analysisInputNoteBody}
          </p>

          <div className="flex flex-col gap-2 font-body text-body-sm leading-relaxed text-on-surface-variant">
            <div id="document-analysis-consent-explanation" className="flex flex-col gap-2">
              <p>
                'Your confirmed document text will be sent to Sarvam 105B through the ScamSaathi backend for AI analysis.'
              </p>
              <p>
                'Sarvam 105B is an external service and processes the text under its own terms and data-retention settings. The result is AI-generated analytical assistance. It may be wrong or incomplete, is not verified intelligence or proof of fraud, and does not assign a final risk classification.'
              </p>
              <p>
                'ScamSaathi does not store your document text or AI result. They stay in this browser tab memory only and are cleared when you leave the results or reload.'
              </p>
            </div>
            <Checkbox
              id="document-analysis-consent-checkbox"
              variant="boxed"
              align="start"
              checked={analysisConsent}
              disabled={disabled}
              onChange={(event) => onAnalysisConsentChange(event.target.checked)}
              label={
                'I understand and consent to sending the confirmed document text to Sarvam 105B for analysis'
              }
              containerClassName="max-lg:[&>label]:min-h-11"
            />
            {analysisError ? (
              <p
                id="document-analysis-consent-error"
                role="alert"
                className="font-body text-body-sm text-on-surface"
              >
                {analysisError.message}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              id="analyze-confirmed-text-btn"
              type="button"
              variant="primary"
              size="md"
              loading={analysisSubmitting}
              loadingText="Analyzing document text with Sarvam 105B..."
              leftIcon={<FileText className="h-4 w-4 shrink-0" aria-hidden="true" />}
              onClick={onAnalyzeConfirmedText}
              disabled={!analysisConsent || analysisSubmitting}
              className="max-lg:min-h-11"
            >
              {copy.analysisChoiceAnalyzeLabel}
            </Button>
          </div>

          {analysisError ? (
            <div
              id="document-analysis-error"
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
                    id="document-analysis-error-message"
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
                    Your confirmed document text was not changed and no demo result was substituted. You can retry manually.
                  </p>
                </div>
              </div>
              <Button
                id="document-analysis-retry-btn"
                type="button"
                variant="secondary"
                size="md"
                loading={analysisSubmitting}
                loadingText="Retrying..."
                leftIcon={<RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />}
                onClick={onAnalyzeConfirmedText}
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

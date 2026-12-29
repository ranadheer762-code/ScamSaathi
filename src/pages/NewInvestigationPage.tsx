import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Info, Layers, Link as LinkIcon, Mail, MessageSquare, Phone } from 'lucide-react';
import { PageHeader, useToast, type TabItem } from '@/components/ui';
import { useDemoRequest } from '@/hooks/useDemoRequest';
import { usePageTitle } from '@/hooks/usePageTitle';
import {
  createSyntheticInvestigationId,
  DEMO_ANALYZE_DELAY_MS,
  emptyInvestigationValues,
  investigationCopy,
  investigationModes,
  isInvestigationMode,
  parseIncomingInvestigationState,
  valuesFromIncoming,
  type EvidenceAttachment,
  type InvestigationErrors,
  type InvestigationField,
  type InvestigationFormValues,
  type InvestigationMode,
  type InvestigationSubmissionState,
} from '@/data/demoInvestigation';
import { mayuraLanguageLabel, translationCopy } from '@/data/translationCopy';
import { transcriptionCopy } from '@/data/transcriptionCopy';
import { DOCUMENT_MAX_BYTES, documentCopy, isParsableDocument } from '@/data/documentCopy';
import { AiAnalysisClientError, analyzeMessage } from '@/lib/aiAnalysisClient';
import { inspectEvidenceFiles } from '@/lib/evidenceAttachments';
import {
  clearInvestigationDraft,
  createAiInvestigationId,
  readInvestigationDraft,
  saveInvestigationSession,
} from '@/lib/investigationSession';
import {
  buildSubmission,
  getFirstInvalidFieldId,
  validateInvestigation,
} from '@/lib/investigationValidation';
import {
  transcribeAudioFile,
  TranslationClientError,
} from '@/lib/transcriptionClient';
import { translateMessageText } from '@/lib/translationClient';
import {
  DocumentClientError,
  getDocumentResults,
  pollDocumentStatus,
  submitDocument,
  withRateLimitRetry,
} from '@/lib/documentClient';
import { AiAnalysisError } from '@/features/investigation/AiAnalysisError';
import { AiMessageConsent } from '@/features/investigation/AiMessageConsent';
import { ArtifactInput } from '@/features/investigation/ArtifactInput';
import { EvidenceAttachments } from '@/features/investigation/EvidenceAttachments';
import { InvestigationActions } from '@/features/investigation/InvestigationActions';
import { InvestigationGuidance } from '@/features/investigation/InvestigationGuidance';
import { InvestigationModeSelector } from '@/features/investigation/InvestigationModeSelector';
import {
  MessageTranslationPanel,
  type TranslationErrorState,
} from '@/features/investigation/MessageTranslationPanel';
import { VoiceTranscriptionPanel } from '@/features/investigation/VoiceTranscriptionPanel';
import { DocumentParsePanel } from '@/features/investigation/DocumentParsePanel';
import { PrivacyNotice } from '@/features/investigation/PrivacyNotice';
import type { AnalysisInputSource } from '@/features/investigation/TranslationResultPanel';
import {
  MAYURA_MAX_INPUT_LENGTH,
  type MayuraLanguage,
  type StoredTranslationResult,
  type TranslationMode,
  type TranslationNumeralsFormat,
  type TranslationOutputScript,
} from '@/types/translation';
import type { StoredAudioTranscription } from '@/types/transcription';

const chipClass =
  'inline-flex items-center gap-gutter-xs whitespace-nowrap rounded-sm border border-outline px-gutter-md py-gutter-xs font-label text-label-md';

const modeIcons: Record<InvestigationMode, typeof LinkIcon> = {
  url: LinkIcon,
  message: MessageSquare,
  phone: Phone,
  email: Mail,
};

const RESULTS_ROUTE_PREFIX = '/investigations/results/';

interface AiRequestErrorState {
  message: string;
  requestId?: string;
}

/**
 * New Investigation screen (Phase 06; Phase 19 adds consented Sarvam 105B message analysis;
 * Phase 20 adds optional, separately consented Sarvam Mayura message translation).
 *
 * URL, Phone, and Email modes remain frontend-only demonstrations: input format is validated
 * locally, attachments stay metadata-only, and a simulated delay opens a clearly labelled
 * synthetic results preview. Message mode calls the ScamSaathi backend only after explicit
 * consent; results are AI-generated observations, not verified intelligence or a final risk
 * classification. Translation is optional, requires its own consent, never replaces the
 * original message, and never runs automatically. Raw message/translation content is kept in
 * memory only and never written to URL params, React Router history state, localStorage, or
 * sessionStorage.
 */
export default function NewInvestigationPage() {
  usePageTitle(investigationCopy.page.title);

  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const demoRequest = useDemoRequest();

  // Prefill arrives through in-memory handoff (Phase 19) with legacy route-state fallback.
  const [incoming] = useState(
    () => readInvestigationDraft() ?? parseIncomingInvestigationState(location.state),
  );
  const [mode, setMode] = useState<InvestigationMode>(incoming?.artifactMode ?? 'url');
  const [values, setValues] = useState<InvestigationFormValues>(() =>
    incoming ? valuesFromIncoming(incoming) : { ...emptyInvestigationValues },
  );
  const [errors, setErrors] = useState<InvestigationErrors>({});
  const [attachments, setAttachments] = useState<EvidenceAttachment[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [showDemoContext] = useState(Boolean(incoming?.syntheticDemo));
  const submissionRef = useRef<InvestigationSubmissionState | null>(null);

  const [aiConsent, setAiConsent] = useState(false);
  const [aiConsentError, setAiConsentError] = useState<string | undefined>(undefined);
  const [aiError, setAiError] = useState<AiRequestErrorState | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);

  // Phase 20 optional translation state. Temporary translation data lives only in this tab's
  // React memory (and, only when translated text is chosen for analysis, in the in-memory
  // investigation session that supplies the results page).
  const [translationConsent, setTranslationConsent] = useState(false);
  const [translationConsentError, setTranslationConsentError] = useState<string | undefined>(
    undefined,
  );
  const [translationTarget, setTranslationTarget] = useState<MayuraLanguage>('en-IN');
  const [translationMode, setTranslationMode] = useState<TranslationMode>('formal');
  const [translationOutputScript, setTranslationOutputScript] =
    useState<TranslationOutputScript | null>(null);
  const [translationNumeralsFormat, setTranslationNumeralsFormat] =
    useState<TranslationNumeralsFormat>('international');
  const [translationResult, setTranslationResult] = useState<StoredTranslationResult | null>(
    null,
  );
  const [translationError, setTranslationError] = useState<TranslationErrorState | null>(null);
  const [translating, setTranslating] = useState(false);
  const [analysisInput, setAnalysisInput] = useState<AnalysisInputSource>('original');
  const translationAbortRef = useRef<AbortController | null>(null);
  const valuesRef = useRef(values);
  valuesRef.current = values;

  // Phase 21 optional transcription state. Temporary recording/transcript data lives only in
  // this tab's React memory (and, when the confirmed transcript is chosen for analysis, in the
  // in-memory investigation session that supplies the results page).
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [transcriptConsent, setTranscriptConsent] = useState(false);
  const [transcriptError, setTranscriptError] = useState<TranslationErrorState | null>(null);
  const [transcribing, setTranscribing] = useState(false);
  const [transcriptionResult, setTranscriptionResult] = useState<StoredAudioTranscription | null>(
    null,
  );
  const [confirmedTranscript, setConfirmedTranscript] = useState<string | null>(null);
  const [transcriptConfirmed, setTranscriptConfirmed] = useState(false);
  const [analysisConsent, setAnalysisConsent] = useState(false);
  const [analysisError, setAnalysisError] = useState<{ message: string; requestId?: string } | null>(
    null,
  );
  const [analysisSubmitting, setAnalysisSubmitting] = useState(false);
  const [wantsTranscriptAnalysis, setWantsTranscriptAnalysis] = useState(false);
  const transcriptionAbortRef = useRef<AbortController | null>(null);
  const analysisAbortRef = useRef<AbortController | null>(null);

  // Phase 22 optional document parsing state. Temporary document/extracted text lives only in
  // this tab's React memory (and, when the confirmed text is chosen for analysis, in the
  // in-memory investigation session that supplies the results page).
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const [documentConsent, setDocumentConsent] = useState(false);
  const [documentContentType, setDocumentContentType] = useState<'printed' | 'handwritten' | 'mixed'>(
    'printed',
  );
  const [documentLanguage, setDocumentLanguage] = useState<string | null>(null);
  const [documentError, setDocumentError] = useState<{
    message: string;
    requestId?: string;
    retryable: boolean;
  } | null>(null);
  const [parsing, setParsing] = useState(false);
  const [documentJobId, setDocumentJobId] = useState<string | null>(null);
  const [documentJobStatus, setDocumentJobStatus] = useState<'pending' | 'running' | 'completed' | 'partially_completed' | 'failed' | 'rejected' | null>(null);
  const [documentParsed, setDocumentParsed] = useState<{
    filename: string | null;
    pageCount: number | null;
    language: string | null;
    status: string | null;
    partial: boolean | null;
    warnings: unknown[] | null;
    pages: Array<{
      pageNum: number | null;
      status: string | null;
      imageWidth: number | null;
      imageHeight: number | null;
      blocks: Array<{
        blockId: string;
        text: string | null;
        layoutTag: string | null;
        readingOrder: number | null;
        coordinates: { x1?: number; y1?: number; x2?: number; y2?: number } | null;
        bboxNorm: number[] | null;
      }>;
    }>;
  } | null>(null);
  const [documentEditedText, setDocumentEditedText] = useState<string | null>(null);
  const [documentTextConfirmed, setDocumentTextConfirmed] = useState(false);
  const [documentAnalysisConsent, setDocumentAnalysisConsent] = useState(false);
  const [documentAnalysisError, setDocumentAnalysisError] = useState<{ message: string; requestId?: string } | null>(
    null,
  );
  const [documentAnalyzing, setDocumentAnalyzing] = useState(false);
  const [documentWantsAnalysis, setDocumentWantsAnalysis] = useState(false);
  const documentAbortRef = useRef<AbortController | null>(null);

  const { page, demoContext } = investigationCopy;
  const isAiMessage = mode === 'message';
  const usingTranslatedAnalysis =
    isAiMessage && analysisInput === 'translated' && translationResult !== null;
  const translationLocked = translating || submitting;

  // Clear prefilled draft immediately after it has been read into component state.
  useEffect(() => {
    clearInvestigationDraft();
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
      abortRef.current = null;
      translationAbortRef.current?.abort();
      translationAbortRef.current = null;
      transcriptionAbortRef.current?.abort();
      transcriptionAbortRef.current = null;
      analysisAbortRef.current?.abort();
      analysisAbortRef.current = null;
      documentAbortRef.current?.abort();
      documentAbortRef.current = null;
    };
  }, []);

  function resetTranslationData() {
    translationAbortRef.current?.abort();
    translationAbortRef.current = null;
    setTranslating(false);
    setTranslationConsent(false);
    setTranslationConsentError(undefined);
    setTranslationError(null);
    setTranslationResult(null);
    setAnalysisInput('original');
    resetTranscriptionData();
  }

  function resetTranscriptionData() {
    transcriptionAbortRef.current?.abort();
    transcriptionAbortRef.current = null;
    analysisAbortRef.current?.abort();
    analysisAbortRef.current = null;
    setTranscribing(false);
    setTranscriptConsent(false);
    setTranscriptError(null);
    setTranscriptionResult(null);
    setConfirmedTranscript(null);
    setTranscriptConfirmed(false);
    setAnalysisConsent(false);
    setAnalysisError(null);
    setAnalysisSubmitting(false);
  }

  function resetDocumentData() {
    documentAbortRef.current?.abort();
    documentAbortRef.current = null;
    setParsing(false);
    setDocumentConsent(false);
    setDocumentContentType('printed');
    setDocumentLanguage(null);
    setDocumentError(null);
    setDocumentJobId(null);
    setDocumentJobStatus(null);
    setDocumentParsed(null);
    setDocumentEditedText(null);
    setDocumentTextConfirmed(false);
    setDocumentAnalysisConsent(false);
    setDocumentAnalysisError(null);
    setDocumentAnalyzing(false);
    setDocumentWantsAnalysis(false);
  }

  function handleModeChange(nextValue: string) {
    if (submitting || translating || !isInvestigationMode(nextValue)) return;
    resetTranslationData();
    setMode(nextValue);
    setErrors({});
    setAiConsent(false);
    setAiConsentError(undefined);
    setAiError(null);
  }

  function handleFieldChange(field: InvestigationField, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    // Errors only describe the active mode; any edit clears them until the next submit.
    setErrors((current) => (Object.keys(current).length > 0 ? {} : current));
    if (mode === 'message' && field === 'message') {
      // Editing the message requires fresh explicit consent for the updated content and
      // invalidates any translation made from the previous wording.
      resetTranslationData();
      setAiConsent(false);
      setAiConsentError(undefined);
      setAiError(null);
    }
  }

  function handleConsentChange(checked: boolean) {
    setAiConsent(checked);
    if (checked) setAiConsentError(undefined);
  }

  function handleTranslationConsentChange(checked: boolean) {
    setTranslationConsent(checked);
    if (checked) setTranslationConsentError(undefined);
  }

  function invalidateTranslationOutput() {
    setTranslationError(null);
    if (!translationResult) return;
    setTranslationResult(null);
    if (analysisInput === 'translated') {
      setAnalysisInput('original');
      setAiConsent(false);
      setAiConsentError(undefined);
      setAiError(null);
    }
  }

  function handleTranslationTargetChange(value: MayuraLanguage) {
    if (translationLocked) return;
    setTranslationTarget(value);
    invalidateTranslationOutput();
  }

  function handleTranslationModeChange(value: TranslationMode) {
    if (translationLocked) return;
    setTranslationMode(value);
    invalidateTranslationOutput();
  }

  function handleTranslationOutputScriptChange(value: TranslationOutputScript | null) {
    if (translationLocked) return;
    setTranslationOutputScript(value);
    invalidateTranslationOutput();
  }

  function handleTranslationNumeralsFormatChange(value: TranslationNumeralsFormat) {
    if (translationLocked) return;
    setTranslationNumeralsFormat(value);
    invalidateTranslationOutput();
  }

  function handleAudioFileChange(file: File | null) {
    setAudioFile(file);
    resetTranscriptionData();
    const fileInput = document.getElementById('transcription-file-input') as HTMLInputElement | null;
    if (fileInput) fileInput.value = '';
  }

  function handleTranscribe() {
    if (transcribing || analysisSubmitting) return;
    if (!audioFile) {
      setTranscriptError({
        message: transcriptionCopy.panel.localTooLongError,
        retryable: false,
      });
      document.getElementById('transcription-file-input')?.focus();
      return;
    }
    if (!transcriptConsent) {
      document.getElementById('transcription-consent-checkbox')?.focus();
      return;
    }

    setTranscriptError(null);
    setTranscriptionResult(null);
    setConfirmedTranscript(null);
    setTranscriptConfirmed(false);
    setAnalysisConsent(false);
    setAnalysisError(null);
    setTranscribing(true);

    const controller = new AbortController();
    transcriptionAbortRef.current = controller;

    void transcribeAudioFile(
      { file: audioFile, consent: true },
      { signal: controller.signal },
    ).then((response) => {
      if (!mountedRef.current) return;
      setTranscriptionResult({
        transcript: response.transcription.transcript,
        languageCode: response.transcription.languageCode,
        languageProbability: response.transcription.languageProbability,
        requestId: response.transcription.requestId,
        model: response.metadata.model,
      });
      setAnalysisConsent(false);
      setAnalysisError(null);
      transcriptionAbortRef.current = null;
      setTranscribing(false);
    }).catch((error: unknown) => {
      if (!mountedRef.current) return;
      transcriptionAbortRef.current = null;
      setTranscribing(false);
      if (error instanceof TranslationClientError) {
        if (error.code === 'REQUEST_CANCELLED') return;
        setTranscriptError({
          message: error.message,
          ...(error.requestId ? { requestId: error.requestId } : {}),
          retryable: ![
            'TRANSCRIPTION_TOO_LONG',
            'TRANSCRIPTION_UNSUPPORTED_FORMAT',
            'TRANSCRIPTION_INVALID_INPUT',
            'TRANSCRIPTION_CONSENT_REQUIRED',
          ].includes(error.code),
        });
        return;
      }
      setTranscriptError({
        message: transcriptionCopy.panel.genericError,
        retryable: true,
      });
    });
  }

  function handleRemoveRecording() {
    if (submitting || transcribing) return;
    transcriptionAbortRef.current?.abort();
    transcriptionAbortRef.current = null;
    setTranscribing(false);
    setAudioFile(null);
    setTranscriptionResult(null);
    setConfirmedTranscript(null);
    setTranscriptConfirmed(false);
    setTranscriptConsent(false);
    setTranscriptError(null);
    setAnalysisConsent(false);
    setAnalysisError(null);
    setAnalysisSubmitting(false);
    const fileInput = document.getElementById('transcription-file-input') as HTMLInputElement | null;
    if (fileInput) fileInput.value = '';
  }

  function handleDocumentFileChange(file: File | null) {
    if (file && file.size > DOCUMENT_MAX_BYTES) {
      toast(documentCopy.panel.tooLargeError, { variant: 'error', duration: 5000 });
      return;
    }
    resetDocumentData();
    setDocumentFile(file);
    const fileInput = document.getElementById('document-file-input') as HTMLInputElement | null;
    if (fileInput) fileInput.value = '';
  }

  function showDocumentError(error: unknown) {
    if (error instanceof DocumentClientError) {
      if (error.code === 'REQUEST_CANCELLED') return;
      setDocumentError({
        message: error.message,
        ...(error.requestId ? { requestId: error.requestId } : {}),
        retryable: error.retryable,
      });
      return;
    }
    setDocumentError({ message: documentCopy.panel.genericError, retryable: true });
  }

  /**
   * Uploads the selected document (or resumes an unfinished job), waits for Sarvam to
   * finish, and stores exactly what the backend returns. Nothing is substituted on failure.
   */
  async function handleDocumentParse() {
    if (parsing || documentAnalyzing) return;
    if (!documentFile) return;
    if (!documentConsent) {
      document.getElementById('document-parse-consent-checkbox')?.focus();
      return;
    }

    // After a timeout or transient error, check the same job again instead of paying for a new one.
    const resumeJobId =
      documentError?.retryable &&
      documentJobStatus !== 'failed' &&
      documentJobStatus !== 'rejected' &&
      !documentParsed
        ? documentJobId
        : null;

    setDocumentError(null);
    setDocumentParsed(null);
    setDocumentEditedText(null);
    setDocumentTextConfirmed(false);
    setDocumentAnalysisConsent(false);
    setDocumentAnalysisError(null);
    setDocumentWantsAnalysis(false);
    if (!resumeJobId) {
      setDocumentJobId(null);
      setDocumentJobStatus(null);
    }
    setParsing(true);

    const controller = new AbortController();
    documentAbortRef.current = controller;
    const { signal } = controller;

    try {
      let jobId = resumeJobId;
      if (!jobId) {
        const submitted = await submitDocument(
          {
            file: documentFile,
            consent: true,
            contentType: documentContentType,
            language: documentLanguage,
          },
          { signal },
        );
        if (signal.aborted) return;
        jobId = submitted.document.jobId;
        setDocumentJobId(jobId);
        setDocumentJobStatus(submitted.document.status);
      }

      const finished = await pollDocumentStatus(jobId, {
        signal,
        onStatus: (status) => {
          if (!signal.aborted) setDocumentJobStatus(status);
        },
      });
      if (signal.aborted) return;

      const { status } = finished.document;
      if (status === 'failed' || status === 'rejected') {
        const reason = finished.document.documents?.find((entry) => entry.error)?.error;
        setDocumentError({
          message: reason
            ? `${documentCopy.panel.jobFailedError} ${reason.message} (${reason.code})`
            : documentCopy.panel.jobFailedError,
          requestId: finished.requestId,
          retryable: reason?.retryable ?? false,
        });
        return;
      }

      const doneJobId = jobId;
      const results = await withRateLimitRetry(
        () => getDocumentResults(doneJobId, { signal }),
        signal,
      );
      if (signal.aborted) return;

      const [first] = results.document.documents;
      const pages = (first?.pages ?? []).map((page) => ({
        pageNum: page.pageNum ?? null,
        status: page.status ?? null,
        imageWidth: page.imageWidth ?? null,
        imageHeight: page.imageHeight ?? null,
        blocks: [...page.blocks].sort((x, y) => (x.readingOrder ?? 0) - (y.readingOrder ?? 0)),
      }));
      if (!pages.some((page) => page.blocks.some((block) => block.text?.trim()))) {
        setDocumentError({
          message: documentCopy.panel.noTextError,
          requestId: results.requestId,
          retryable: false,
        });
        return;
      }

      setDocumentJobStatus(results.document.status);
      setDocumentParsed({
        filename: first?.filename ?? null,
        pageCount: first?.pageCount ?? null,
        language: first?.language ?? null,
        status: first?.status ?? null,
        partial: first?.partial ?? results.document.status === 'partially_completed',
        warnings: first?.warnings ?? null,
        pages,
      });
    } catch (error: unknown) {
      if (mountedRef.current && !signal.aborted) showDocumentError(error);
    } finally {
      if (documentAbortRef.current === controller) {
        documentAbortRef.current = null;
        if (mountedRef.current) setParsing(false);
      }
    }
  }

  function handleDocumentRemove() {
    // Allowed while a job is running: removing the document cancels tracking of it.
    if (documentAnalyzing) return;
    documentAbortRef.current?.abort();
    documentAbortRef.current = null;
    setParsing(false);
    setDocumentFile(null);
    setDocumentConsent(false);
    setDocumentContentType('printed');
    setDocumentLanguage(null);
    setDocumentError(null);
    setDocumentJobId(null);
    setDocumentJobStatus(null);
    setDocumentParsed(null);
    setDocumentEditedText(null);
    setDocumentTextConfirmed(false);
    setDocumentAnalysisConsent(false);
    setDocumentAnalysisError(null);
    setDocumentAnalyzing(false);
    setDocumentWantsAnalysis(false);
    const fileInput = document.getElementById('document-file-input') as HTMLInputElement | null;
    if (fileInput) fileInput.value = '';
  }

  function handleDocumentConfirmText(text: string) {
    setDocumentEditedText(text.trim());
    setDocumentTextConfirmed(true);
    setDocumentAnalysisConsent(false);
    setDocumentAnalysisError(null);
  }

  async function handleDocumentAnalyzeConfirmedText() {
    if (documentAnalyzing) return;
    if (!documentEditedText) return;
    if (!documentAnalysisConsent) {
      setDocumentAnalysisError({ message: 'Confirm your consent before sending the document text for AI analysis.' });
      return;
    }

    const currentText = documentEditedText;
    setDocumentAnalysisError(null);
    setDocumentAnalyzing(true);

    const controller = new AbortController();
    analysisAbortRef.current = controller;

    try {
      const response = await analyzeMessage(
        { message: currentText, language: 'auto', consent: true },
        { signal: controller.signal },
      );
      if (!mountedRef.current) return;

      const id = createAiInvestigationId();
      saveInvestigationSession(id, {
        kind: 'ai-message',
        result: {
          id,
          message: currentText,
          analysisInput: 'original',
          documentParse: {
            jobId: documentJobId ?? null,
            status: documentJobStatus ?? null,
            parsedText: documentEditedText ?? currentText,
          },
          requestId: response.requestId,
          analysis: response.analysis,
          metadata: response.metadata,
        },
      });
      analysisAbortRef.current = null;
      setDocumentAnalyzing(false);
      navigate(`${RESULTS_ROUTE_PREFIX}${encodeURIComponent(id)}`);
    } catch (error: unknown) {
      if (!mountedRef.current) return;
      analysisAbortRef.current = null;
      setDocumentAnalyzing(false);
      if (error instanceof AiAnalysisClientError) {
        if (error.code === 'REQUEST_CANCELLED') return;
        setDocumentAnalysisError({
          message: error.message,
          ...(error.requestId ? { requestId: error.requestId } : {}),
        });
        return;
      }
      setDocumentAnalysisError({ message: 'AI analysis could not be completed. Please try again.' });
    }
  }

  function handleDocumentTextAnalysisChoiceChange(value: 'analyze' | 'keep') {
    setDocumentWantsAnalysis(value === 'analyze');
    if (value === 'keep') {
      setDocumentAnalysisConsent(false);
      setDocumentAnalysisError(null);
    }
  }

  function handleConfirmTranscript(text: string) {
    setConfirmedTranscript(text.trim());
    setTranscriptConfirmed(true);
    setAnalysisConsent(false);
    setAnalysisError(null);
  }

  async function handleAnalyzeConfirmedTranscript() {
    if (analysisSubmitting) return;
    if (!confirmedTranscript) return;
    if (!analysisConsent) {
      setAnalysisError({ message: 'Confirm your consent before sending the transcript for AI analysis.' });
      return;
    }

    const currentTranscript = confirmedTranscript;
    setAnalysisError(null);
    setAnalysisSubmitting(true);

    const controller = new AbortController();
    analysisAbortRef.current = controller;

    try {
      const response = await analyzeMessage(
        { message: currentTranscript, language: 'auto', consent: true },
        { signal: controller.signal },
      );
      if (!mountedRef.current) return;

      const id = createAiInvestigationId();
      saveInvestigationSession(id, {
        kind: 'ai-message',
        result: {
          id,
          message: currentTranscript,
          analysisInput: 'original',
          audioTranscription: {
            transcript: transcriptionResult?.transcript ?? currentTranscript,
            languageCode: transcriptionResult?.languageCode ?? null,
            languageProbability: transcriptionResult?.languageProbability ?? null,
            requestId: transcriptionResult?.requestId ?? null,
            model: transcriptionResult?.model ?? 'saaras:v4',
          },
          requestId: response.requestId,
          analysis: response.analysis,
          metadata: response.metadata,
        },
      });
      analysisAbortRef.current = null;
      setAnalysisSubmitting(false);
      navigate(`${RESULTS_ROUTE_PREFIX}${encodeURIComponent(id)}`);
    } catch (error: unknown) {
      if (!mountedRef.current) return;
      analysisAbortRef.current = null;
      setAnalysisSubmitting(false);
      if (error instanceof AiAnalysisClientError) {
        if (error.code === 'REQUEST_CANCELLED') return;
        setAnalysisError({
          message: error.message,
          ...(error.requestId ? { requestId: error.requestId } : {}),
        });
        return;
      }
      setAnalysisError({ message: 'AI analysis could not be completed. Please try again.' });
    }
  }

  function handleTranscriptAnalysisChoiceChange(value: 'analyze' | 'keep') {
    setWantsTranscriptAnalysis(value === 'analyze');
    if (value === 'keep') {
      setAnalysisConsent(false);
      setAnalysisError(null);
    }
  }

  function handleAnalysisInputChange(value: AnalysisInputSource) {
    if (submitting || translating) return;
    if (value === 'translated' && !translationResult) return;
    setAnalysisInput(value);
    // Changing which text will be analyzed requires fresh explicit analysis consent.
    setAiConsent(false);
    setAiConsentError(undefined);
    setAiError(null);
  }

  function handleClearTranslation() {
    if (submitting) return;
    translationAbortRef.current?.abort();
    translationAbortRef.current = null;
    setTranslating(false);
    setTranslationResult(null);
    setTranslationError(null);
    setTranslationConsent(false);
    setTranslationConsentError(undefined);
    if (analysisInput === 'translated') {
      setAnalysisInput('original');
      setAiConsent(false);
      setAiConsentError(undefined);
      setAiError(null);
    }
  }

  function handleAddFiles(files: File[]) {
    // The first PDF or image goes to the real Document Parsing panel; the rest stay local.
    const document_ = documentFile ? undefined : files.find(isParsableDocument);
    if (document_) {
      handleDocumentFileChange(document_);
      requestAnimationFrame(() => {
        document
          .getElementById('document-parse-panel')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else if (documentFile && files.some(isParsableDocument)) {
      toast(documentCopy.panel.oneAtATime);
    }
    const { accepted, skipped } = inspectEvidenceFiles(files.filter((file) => file !== document_));
    if (accepted.length > 0) {
      const stamp = Date.now();
      setAttachments((current) => [
        ...current,
        ...accepted.map((file, index) => ({
          ...file,
          id: `att-${stamp}-${index}-${Math.random().toString(36).slice(2, 6)}`,
        })),
      ]);
      toast(investigationCopy.toasts.attachedLocally);
    }
    if (skipped.length > 0) {
      toast(investigationCopy.toasts.skippedFiles, { variant: 'error', duration: 5000 });
    }
  }

  function handleRemoveAttachment(id: string) {
    setAttachments((current) => current.filter((attachment) => attachment.id !== id));
    toast(investigationCopy.toasts.attachmentRemoved);
  }

  function handleClear() {
    if (submitting) return;
    demoRequest.cancel();
    abortRef.current?.abort();
    abortRef.current = null;
    submissionRef.current = null;
    resetTranslationData();
    resetDocumentData();
    setDocumentFile(null);
    setValues({ ...emptyInvestigationValues });
    setErrors({});
    setAttachments([]);
    setTranslationTarget('en-IN');
    setTranslationMode('formal');
    setTranslationOutputScript(null);
    setTranslationNumeralsFormat('international');
    setAiConsent(false);
    setAiConsentError(undefined);
    setAiError(null);
    toast(investigationCopy.toasts.formCleared);
  }

  async function handleTranslate() {
    if (submitting || translating) return;
    const message = valuesRef.current.message;
    if (!message.trim()) {
      setErrors({ message: investigationCopy.message.errorRequired });
      document.getElementById('message-input')?.focus();
      return;
    }
    if (message.length > MAYURA_MAX_INPUT_LENGTH) {
      setTranslationError({
        message: translationCopy.panel.localTooLongError,
        retryable: false,
      });
      document.getElementById('message-input')?.focus();
      return;
    }
    if (!translationConsent) {
      setTranslationConsentError(translationCopy.consent.requiredError);
      document.getElementById('translation-consent-checkbox')?.focus();
      return;
    }

    setErrors({});
    setTranslationConsentError(undefined);
    setTranslationError(null);
    setTranslationResult(null);
    setAnalysisInput('original');
    setAiConsent(false);
    setAiConsentError(undefined);
    setAiError(null);
    setTranslating(true);

    const controller = new AbortController();
    translationAbortRef.current = controller;

    try {
      const response = await translateMessageText(
        {
          input: message,
          sourceLanguage: 'auto',
          targetLanguage: translationTarget,
          mode: translationMode,
          outputScript: translationOutputScript,
          numeralsFormat: translationNumeralsFormat,
          consent: true,
        },
        { signal: controller.signal },
      );
      if (!mountedRef.current) return;
      if (valuesRef.current.message !== message) {
        translationAbortRef.current = null;
        setTranslating(false);
        return;
      }

      setTranslationResult({
        originalText: response.translation.originalText,
        translatedText: response.translation.translatedText,
        sourceLanguage: response.translation.sourceLanguage,
        targetLanguage: response.translation.targetLanguage,
        mode: translationMode,
        outputScript: translationOutputScript,
        numeralsFormat: translationNumeralsFormat,
        requestId: response.requestId,
        metadata: response.metadata,
      });
      setAnalysisInput('original');
      setAiConsent(false);
      setAiConsentError(undefined);
      setAiError(null);
      translationAbortRef.current = null;
      setTranslating(false);
    } catch (error: unknown) {
      if (!mountedRef.current) return;
      translationAbortRef.current = null;
      setTranslating(false);
      if (error instanceof TranslationClientError) {
        if (error.code === 'REQUEST_CANCELLED') return;
        const retryable = ![
          'TRANSLATION_TOO_LONG',
          'TRANSLATION_UNSUPPORTED_LANGUAGE',
          'TRANSLATION_INVALID_INPUT',
          'TRANSLATION_CONSENT_REQUIRED',
        ].includes(error.code);
        setTranslationError({
          message: error.message,
          ...(error.requestId ? { requestId: error.requestId } : {}),
          retryable,
        });
        return;
      }
      setTranslationError({
        message: translationCopy.panel.genericError,
        retryable: true,
      });
    }
  }

  async function runMessageAnalysis() {
    if (submitting) return;
    const currentMessage = valuesRef.current.message;
    const translationSnapshot =
      mode === 'message' && analysisInput === 'translated' && translationResult
        ? translationResult
        : null;

    if (!currentMessage.trim()) {
      setErrors({ message: investigationCopy.message.errorRequired });
      document.getElementById('message-input')?.focus();
      return;
    }
    if (!aiConsent) {
      setAiConsentError(
        translationSnapshot
          ? investigationCopy.aiConsent.translatedRequiredError
          : investigationCopy.aiConsent.requiredError,
      );
      document.getElementById('ai-consent-checkbox')?.focus();
      return;
    }

    const originalMessage = currentMessage;
    const analysisMessage = translationSnapshot
      ? translationSnapshot.translatedText
      : originalMessage;
    const analysisLanguage = translationSnapshot ? translationSnapshot.targetLanguage : 'auto';

    setErrors({});
    setAiConsentError(undefined);
    setAiError(null);
    setSubmitting(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await analyzeMessage(
        { message: analysisMessage, language: analysisLanguage, consent: true },
        { signal: controller.signal },
      );
      if (!mountedRef.current) return;

      const id = createAiInvestigationId();
      saveInvestigationSession(id, {
        kind: 'ai-message',
        result: {
          id,
          message: originalMessage,
          analysisInput: translationSnapshot ? 'translated' : 'original',
          ...(translationSnapshot
            ? {
                translation: {
                  originalText: translationSnapshot.originalText,
                  translatedText: translationSnapshot.translatedText,
                  sourceLanguage: translationSnapshot.sourceLanguage,
                  targetLanguage: translationSnapshot.targetLanguage,
                  model: translationSnapshot.metadata.model,
                },
              }
            : {}),
          requestId: response.requestId,
          analysis: response.analysis,
          metadata: response.metadata,
        },
      });
      abortRef.current = null;
      setSubmitting(false);
      // No raw message or translation is placed in route state or URL parameters; only an
      // opaque ID is routed. The results view reads the in-memory session entry.
      navigate(`${RESULTS_ROUTE_PREFIX}${encodeURIComponent(id)}`);
    } catch (error: unknown) {
      if (!mountedRef.current) return;
      abortRef.current = null;
      setSubmitting(false);
      if (error instanceof AiAnalysisClientError) {
        if (error.code === 'REQUEST_CANCELLED') return;
        setAiError({
          message: error.message,
          ...(error.requestId ? { requestId: error.requestId } : {}),
        });
        return;
      }
      setAiError({
        message: 'AI analysis could not be completed. Please try again.',
      });
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || translating || parsing || documentAnalyzing) return;

    // With a document attached and no typed message, the submit button works on the document.
    const messageEmpty = !values.message.trim();
    if (documentFile && !documentParsed && (mode !== 'message' || messageEmpty)) {
      setErrors({});
      if (!documentConsent) {
        toast(documentCopy.consent.requiredError, { variant: 'error' });
        document.getElementById('document-parse-consent-checkbox')?.focus();
        return;
      }
      void handleDocumentParse();
      return;
    }
    if (mode === 'message' && messageEmpty && documentTextConfirmed && documentWantsAnalysis) {
      void handleDocumentAnalyzeConfirmedText();
      return;
    }

    const nextErrors = validateInvestigation(mode, values);
    if (Object.keys(nextErrors).length > 0) {
      const field = document.getElementById(getFirstInvalidFieldId(mode));
      if (documentParsed && !(field as HTMLInputElement | null)?.value.trim()) {
        toast(documentCopy.panel.reviewBelow);
        document.getElementById('document-parse-result')?.scrollIntoView({ behavior: 'smooth' });
        return;
      }
      setErrors(nextErrors);
      document.getElementById(getFirstInvalidFieldId(mode))?.focus();
      return;
    }

    setErrors({});

    if (mode === 'message') {
      if (transcriptConfirmed && wantsTranscriptAnalysis) {
        if (!analysisConsent) {
          setAnalysisError({
            message: 'Confirm your consent before sending the transcript for AI analysis.',
          });
          return;
        }
        void handleAnalyzeConfirmedTranscript();
        return;
      }
      if (documentTextConfirmed && documentWantsAnalysis) {
        if (!documentAnalysisConsent) {
          setDocumentAnalysisError({
            message: 'Confirm your consent before sending the document text for AI analysis.',
          });
          return;
        }
        void handleDocumentAnalyzeConfirmedText();
        return;
      }
      if (!aiConsent) {
        setAiConsentError(
          analysisInput === 'translated' && translationResult
            ? investigationCopy.aiConsent.translatedRequiredError
            : investigationCopy.aiConsent.requiredError,
        );
        document.getElementById('ai-consent-checkbox')?.focus();
        return;
      }
      void runMessageAnalysis();
      return;
    }

    const built = buildSubmission(mode, values);
    const investigationId = createSyntheticInvestigationId();

    submissionRef.current = {
      investigationId,
      artifact: built.artifact,
      artifactMode: mode,
      syntheticDemo: true,
      ...(built.context ? { context: built.context } : {}),
      ...(attachments.length > 0
        ? {
            attachments: attachments.map(({ name, kind, size }) => ({ name, kind, size })),
          }
        : {}),
    };

    setSubmitting(true);
    demoRequest.run(DEMO_ANALYZE_DELAY_MS, () => {
      const submission = submissionRef.current;
      if (!submission) return;
      saveInvestigationSession(submission.investigationId, {
        kind: 'demo',
        submission,
      });
      // Submission content stays in memory only; no raw artifact is placed in history state.
      navigate(`${RESULTS_ROUTE_PREFIX}${encodeURIComponent(submission.investigationId)}`);
    });
  }

  const modeTabItems: TabItem[] = investigationModes.map((item) => ({
    id: item.id,
    label: item.label,
    icon: modeIcons[item.id],
    // Keep the active tab readable while loading, but block switching modes mid-submit.
    disabled: (submitting || translating || parsing) && item.id !== mode,
    content: <ArtifactInput mode={item.id} values={values} errors={errors} onChange={handleFieldChange} />,
  }));

  return (
    <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-gutter-xl">
      <PageHeader
        title={page.title}
        description={page.description}
        breadcrumbs={[{ label: 'Overview', href: '/overview' }, { label: page.title }]}
        actions={
          <>
            <span className={`${chipClass} bg-surface-elevated text-on-surface-variant`}>
              <Layers className="h-3.5 w-3.5 text-on-surface-variant" aria-hidden="true" />
              {page.workspaceChip}
            </span>
            {isAiMessage ? (
              <span
                className={`${chipClass} min-w-0 bg-primary-container text-on-primary-container`}
                title={page.aiChipDescription}
              >
                <span className="truncate">{page.aiChip}</span>
                <span className="sr-only"> — {page.aiChipDescription}</span>
              </span>
            ) : (
              <span
                className={`${chipClass} min-w-0 bg-primary-container text-on-primary-container`}
                title={page.demoChipDescription}
              >
                <span className="truncate">{page.demoChip}</span>
                <span className="sr-only"> — {page.demoChipDescription}</span>
              </span>
            )}
          </>
        }
      />

      {showDemoContext ? (
        <div
          id="demo-context-banner"
          role="status"
          className="flex items-start gap-gutter-md rounded-md border border-outline bg-surface-elevated px-gutter-lg py-gutter-md"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-on-surface" aria-hidden="true" />
          <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
            <span className="font-medium text-on-surface">{demoContext.title}</span>{' '}
            {demoContext.body}
          </p>
        </div>
      ) : null}

      <form
        id="investigation-form"
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-gutter-xl"
      >
        <section
          aria-label="Investigation input workspace"
          className="flex flex-col gap-gutter-xl rounded-md border border-outline bg-surface p-gutter-xl lg:p-8"
        >
          <InvestigationModeSelector
            items={modeTabItems}
            value={mode}
            onValueChange={handleModeChange}
          />

          <div className="border-t border-outline-subtle" aria-hidden="true" />

          {isAiMessage ? (
            <VoiceTranscriptionPanel
              file={audioFile}
              onFileChange={handleAudioFileChange}
              consent={transcriptConsent}
              onConsentChange={setTranscriptConsent}
              error={transcriptError}
              transcribing={transcribing}
              transcriptionResult={transcriptionResult}
              confirmedTranscript={confirmedTranscript}
              transcriptConfirmed={transcriptConfirmed}
              analysisConsent={analysisConsent}
              onAnalysisConsentChange={setAnalysisConsent}
              analysisError={analysisError}
              analysisSubmitting={analysisSubmitting}
              onRemoveRecording={handleRemoveRecording}
              onTranscribe={() => {
                void handleTranscribe();
              }}
              onRetryTranscribe={() => {
                void handleTranscribe();
              }}
              onConfirmTranscript={handleConfirmTranscript}
              onAnalyzeConfirmedTranscript={() => {
                void handleAnalyzeConfirmedTranscript();
              }}
              wantsTranscriptAnalysis={wantsTranscriptAnalysis}
              onTranscriptAnalysisChoiceChange={handleTranscriptAnalysisChoiceChange}
            />
          ) : null}

          {documentFile || (isAiMessage && !audioFile && !transcriptionResult && !confirmedTranscript) ? (
            <DocumentParsePanel
              file={documentFile}
              onFileChange={handleDocumentFileChange}
              consent={documentConsent}
              onConsentChange={setDocumentConsent}
              contentType={documentContentType}
              onContentTypeChange={setDocumentContentType}
              error={documentError}
              parsing={parsing}
              jobId={documentJobId}
              jobStatus={documentJobStatus}
              parsed={documentParsed}
              editedText={documentEditedText}
              textConfirmed={documentTextConfirmed}
              analysisConsent={documentAnalysisConsent}
              onAnalysisConsentChange={setDocumentAnalysisConsent}
              analysisError={documentAnalysisError}
              analyzing={documentAnalyzing}
              onRemoveDocument={handleDocumentRemove}
              onParseDocument={() => {
                void handleDocumentParse();
              }}
              onRetryParse={() => {
                void handleDocumentParse();
              }}
              onConfirmText={handleDocumentConfirmText}
              onAnalyzeConfirmedText={() => {
                void handleDocumentAnalyzeConfirmedText();
              }}
              wantsTextAnalysisChoice={documentWantsAnalysis}
              onTextAnalysisChoiceChange={handleDocumentTextAnalysisChoiceChange}
            />
          ) : null}

          {isAiMessage && !audioFile && !transcriptionResult && !confirmedTranscript ? (
            <MessageTranslationPanel
              messageLength={values.message.length}
              targetLanguage={translationTarget}
              mode={translationMode}
              outputScript={translationOutputScript}
              numeralsFormat={translationNumeralsFormat}
              consent={translationConsent}
              consentError={translationConsentError}
              error={translationError}
              translating={translating}
              analysisSubmitting={submitting}
              result={translationResult}
              analysisInput={analysisInput}
              onTargetLanguageChange={handleTranslationTargetChange}
              onModeChange={handleTranslationModeChange}
              onOutputScriptChange={handleTranslationOutputScriptChange}
              onNumeralsFormatChange={handleTranslationNumeralsFormatChange}
              onConsentChange={handleTranslationConsentChange}
              onTranslate={() => {
                void handleTranslate();
              }}
              onRetry={() => {
                void handleTranslate();
              }}
              onClearTranslation={handleClearTranslation}
              onAnalysisInputChange={handleAnalysisInputChange}
            />
          ) : null}

          {isAiMessage && !audioFile && !transcriptionResult && !confirmedTranscript ? (
            <AiMessageConsent
              messageLength={
                usingTranslatedAnalysis && translationResult
                  ? translationResult.translatedText.length
                  : values.message.length
              }
              consent={aiConsent}
              onConsentChange={handleConsentChange}
              error={aiConsentError}
              disabled={submitting || translating}
              inputKind={usingTranslatedAnalysis ? 'translated' : 'original'}
              targetLanguageLabel={
                usingTranslatedAnalysis && translationResult
                  ? mayuraLanguageLabel(translationResult.targetLanguage)
                  : undefined
              }
            />
          ) : null}

          <EvidenceAttachments
            attachments={attachments}
            onAddFiles={handleAddFiles}
            onRemove={handleRemoveAttachment}
          />

          <PrivacyNotice isAiMessage={isAiMessage} />

          {isAiMessage && aiError ? (
            <AiAnalysisError
              message={aiError.message}
              requestId={aiError.requestId}
              submitting={submitting}
              onRetry={() => {
                if (!submitting) void runMessageAnalysis();
              }}
            />
          ) : null}

          <InvestigationActions
            submitting={submitting}
            onClear={handleClear}
            isAiMessage={isAiMessage}
            disabled={translating || transcribing || parsing || documentAnalyzing}
          />
        </section>
      </form>

      <InvestigationGuidance />
    </div>
  );
}

/**
 * Copy, mode definitions, and fixtures for the New Investigation screen.
 *
 * URL, Phone, and Email modes remain frontend-only demonstration previews: no network requests
 * are made, no files are uploaded or read, and submitting opens a clearly labelled synthetic
 * results preview. Message mode integrates with ScamSaathi's backend and Sarvam 105B after
 * explicit user consent (Phase 19); raw message content is never placed in route state, URLs,
 * localStorage, or sessionStorage.
 */

import type { ArtifactModeId } from '@/data/demoOverview';

/** Modes offered on the New Investigation screen. URL, Message, and Phone match Overview. */
export type InvestigationMode = ArtifactModeId | 'email';

export interface InvestigationModeMeta {
  id: InvestigationMode;
  label: string;
}

export const investigationModes: InvestigationModeMeta[] = [
  { id: 'url', label: 'URL' },
  { id: 'message', label: 'Message' },
  { id: 'phone', label: 'Phone Number' },
  { id: 'email', label: 'Email' },
];

export function isInvestigationMode(value: unknown): value is InvestigationMode {
  return (
    typeof value === 'string' && investigationModes.some((mode) => mode.id === value)
  );
}

export const DEFAULT_PHONE_COUNTRY = '+1';

export interface PhoneCountryOption {
  value: string;
  label: string;
}

/** Country codes offered in the Stitch reference. The default mirrors the reference. */
export const phoneCountryOptions: PhoneCountryOption[] = [
  { value: '+1', label: '+1 (US / CA)' },
  { value: '+91', label: '+91 (IN)' },
  { value: '+44', label: '+44 (UK)' },
  { value: '+61', label: '+61 (AU)' },
  { value: '+65', label: '+65 (SG)' },
  { value: '+49', label: '+49 (DE)' },
];

export interface InvestigationFormValues {
  url: string;
  message: string;
  phone: string;
  phoneCountry: string;
  phoneContext: string;
  emailSender: string;
  emailSubject: string;
  emailBody: string;
}

export const emptyInvestigationValues: InvestigationFormValues = {
  url: '',
  message: '',
  phone: '',
  phoneCountry: DEFAULT_PHONE_COUNTRY,
  phoneContext: '',
  emailSender: '',
  emailSubject: '',
  emailBody: '',
};

export type InvestigationField = keyof InvestigationFormValues;
export type InvestigationErrors = Partial<Record<InvestigationField, string>>;

export type AttachmentKind = 'Screenshot' | 'Document' | 'Audio recording';

export interface EvidenceAttachment {
  id: string;
  name: string;
  kind: AttachmentKind;
  size: string;
}

/** Route state emitted by the Overview Quick Actions panel and consumed on this screen. */
export interface IncomingInvestigationState {
  artifact: string;
  artifactMode: InvestigationMode;
  syntheticDemo: boolean;
}

/**
 * Parses arbitrary history state defensively. Invalid or missing state is ignored (the screen
 * opens empty in the default URL mode) rather than being coerced into a guessed mode.
 */
export function parseIncomingInvestigationState(state: unknown): IncomingInvestigationState | null {
  if (!state || typeof state !== 'object') return null;
  const candidate = state as Record<string, unknown>;
  if (!isInvestigationMode(candidate.artifactMode)) return null;

  return {
    artifact: typeof candidate.artifact === 'string' ? candidate.artifact : '',
    artifactMode: candidate.artifactMode,
    syntheticDemo: candidate.syntheticDemo === true,
  };
}

/** Maps validated incoming state onto the matching mode's field. */
export function valuesFromIncoming(
  incoming: IncomingInvestigationState,
): InvestigationFormValues {
  const values: InvestigationFormValues = { ...emptyInvestigationValues };
  const { artifact, artifactMode } = incoming;

  if (artifactMode === 'url') {
    values.url = artifact;
  } else if (artifactMode === 'message') {
    values.message = artifact;
  } else if (artifactMode === 'phone') {
    values.phone = artifact;
    const matchedCountry = phoneCountryOptions.find(
      (option) =>
        artifact.startsWith(option.value) &&
        /^(?:\D|$)/.test(artifact.slice(option.value.length, option.value.length + 1)),
    );
    if (matchedCountry) values.phoneCountry = matchedCountry.value;
  } else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(artifact.trim())) {
    values.emailSender = artifact;
  } else {
    values.emailBody = artifact;
  }

  return values;
}

/** State handed to the results route for URL, Phone, and Email demonstration previews. */
export interface InvestigationSubmissionState {
  investigationId: string;
  artifact: string;
  artifactMode: InvestigationMode;
  syntheticDemo: true;
  context?: string;
  attachments?: Array<{ name: string; kind: AttachmentKind; size: string }>;
}

/** Short simulated loading delay matching the Stitch interaction state. */
export const DEMO_ANALYZE_DELAY_MS = 1000;

/** Synthetic investigation identifier, clearly distinguishable from fixture IDs. */
export function createSyntheticInvestigationId(): string {
  const suffix = Date.now().toString(36).toUpperCase().slice(-6);
  return `INV-DEMO-${suffix}`;
}

export const ATTACHMENT_ACCEPT = '.png,.jpg,.jpeg,.webp,.tif,.tiff,.pdf,.txt,.eml,.mp3,.wav,.m4a';
export const ATTACHMENT_MAX_BYTES = 25 * 1024 * 1024;

export const investigationCopy = {
  page: {
    title: 'New Investigation',
    description:
      'Inspect suspicious URLs, messages, emails, and phone numbers with demonstration previews, consented AI-assisted message analysis, and optional Sarvam Mayura translation.',
    workspaceChip: 'Personal Workspace',
    demoChip: 'Demonstration Mode',
    demoChipDescription:
      'URL, phone, and email analysis is a demonstration preview: what you type there is not sent to a server or really analyzed. Document parsing is real and needs its own consent.',
    aiChip: 'Sarvam AI Analysis',
    aiChipDescription:
      'Message mode analyzes your message with Sarvam 105B after explicit consent and offers optional Sarvam Mayura translation with its own consent. Both send text through the ScamSaathi backend only; output is unverified analytical assistance and does not assign a final risk classification.',
  },
  demoContext: {
    title: 'Prefilled context.',
    body: 'Opened from Overview Quick Actions with prefilled content. Message analysis sends the message to Sarvam AI through the ScamSaathi backend only after explicit consent; URL, phone, and email modes remain synthetic demonstration previews and are not uploaded or analyzed. Document parsing is separate and needs its own consent.',
  },
  selector: {
    heading: '1. Select Artifact Type',
    helper: 'Choose the format of the suspicious content',
    tablistLabel: 'Artifact input modes',
  },
  url: {
    label: 'Suspicious URL or Domain',
    badgeIdle: 'Include http:// or https://',
    badgeValid: 'Valid URL format',
    badgeInvalid: 'Enter a complete URL (e.g. https://example.com)',
    placeholder: 'https://example.com',
    helper:
      'In the full product, ScamSaathi inspects domain registration metadata, redirect chains, and known indicator patterns without visiting the link from your browser. This demonstration preview checks URL format only.',
    errorRequired: 'Enter a suspicious URL or domain to investigate.',
    errorInvalid:
      'Enter a complete URL starting with http:// or https:// (e.g. https://example.com).',
  },
  message: {
    label: 'SMS or WhatsApp Message Content',
    placeholder: 'Paste suspicious SMS or WhatsApp message here.',
    helper:
      'Remove personal account numbers, OTPs, or private addresses if they are not needed for analysis.',
    maxLength: 2000,
    counterSuffix: ' / 2,000 characters',
    errorRequired: 'Enter or paste the suspicious message content.',
    errorTooLong: 'Message must be 2,000 characters or fewer.',
  },
  phone: {
    label: 'Phone Number',
    countryLabel: 'Country code',
    placeholder: '555-0194',
    contextLabel: 'Optional Context',
    contextPlaceholder: 'e.g., Unsolicited bank fraud desk call requesting remote screen access',
    errorRequired: 'Enter the phone number you want to investigate.',
    errorInvalid:
      'Enter a valid phone number using 6–15 digits (spaces, dashes, parentheses, or + country code are allowed).',
  },
  email: {
    senderLabel: 'Sender Email Address',
    senderPlaceholder: 'support@example-verify.com',
    subjectLabel: 'Subject',
    subjectPlaceholder: 'e.g., Action required: Unusual account sign-in',
    bodyLabel: 'Email Content',
    bodyPlaceholder: 'Paste the email body, links, or raw authentication headers here...',
    errorRequired: 'Enter a sender email address or paste the email content.',
    errorInvalidSender: 'Enter a valid sender email address (e.g. support@example.com).',
  },
  attachments: {
    heading: '2. Evidence Attachments',
    optionalBadge: 'Optional',
    helper: 'Screenshots, documents, or voice recordings',
    dropTitle: 'Drag and drop files here, or browse from your device',
    formats:
      'Screenshots (PNG, JPG, TIFF, WebP), Documents (PDF, TXT, EML), Audio (MP3, WAV, M4A) · Max 25 MB each, 20 MB for parsing',
    browseLabel: 'Browse files',
    listLabel: 'Attached evidence files',
    removeLabel: 'Remove',
    demoNote:
      'One PDF or PNG, JPG or TIFF image at a time opens in Document Parsing, and is uploaded to Sarvam Vision only after you consent. Files listed here stay in this browser tab and are not uploaded, stored, or analyzed.',
  },
  privacy: {
    title: 'Privacy & Data Handling',
    bullets: [
      'Personal information is handled carefully and isolated to your workspace.',
      'Sensitive identifiers should be removed before any community sharing.',
      'Submitting an investigation does not automatically publish a community report.',
    ],
    actionLabel: 'Privacy details',
    modalTitle: 'Privacy & Data Handling',
    modalParagraphs: [
      'Investigations you submit remain private to your Personal Workspace by default. Nothing is shared with the Community Protection Network unless you explicitly submit an anonymized report.',
      'Before any optional community sharing, ScamSaathi prompts you to redact personal names, phone digits, account numbers, and private addresses.',
    ],
    modalDemoNote:
      'URL, phone, and email analysis is a demonstration preview: what you type is not sent, stored, or analyzed, and submitting it opens a synthetic, clearly labelled results screen. The exception is a PDF or image in Document Parsing: after you consent, that file is sent to the ScamSaathi backend and forwarded to Sarvam Vision Document AI (an external service).',
    modalAiNote:
      'Message mode is different: after you tick the consent checkbox and click Analyze Message with Sarvam AI, the message text is sent from your browser to the ScamSaathi backend and forwarded to Sarvam AI (an external service) for analysis. No automatic redaction is applied before sending; remove sensitive details first. ScamSaathi does not store the message or AI result; they stay in this browser tab memory and are cleared when you leave the results or reload. Optionally, after ticking the separate translation consent checkbox and clicking Translate Message, the message text is sent to the ScamSaathi backend and forwarded to Sarvam Mayura (an external service) for translation; no automatic redaction is applied and translation is not an anonymisation guarantee. Translation results stay in browser tab memory only and are cleared when you change the message, clear the form, or leave the page. URL, phone, and email modes remain synthetic demonstration previews. A PDF or image in Document Parsing is uploaded to Sarvam Vision Document AI through the backend only after its own consent.',
    understoodLabel: 'Understood',
  },
  aiConsent: {
    heading: 'AI Analysis Consent',
    tag: 'Sarvam 105B',
    paragraphs: [
      'Analyzing a message sends real data to an external AI service. When you click Analyze Message with Sarvam AI, the message text shown above is sent from your browser to the ScamSaathi backend and then forwarded to Sarvam AI (an external service) using the sarvam-105b model. Sarvam AI processes it under its own terms and data-retention settings.',
      'No automatic redaction is applied before sending. This is not an anonymisation guarantee. Remove OTPs, passwords, PINs, card or account numbers, and other personal details you do not want processed; the analysis uses the message exactly as submitted.',
      'The result is AI-generated analytical assistance. It may be wrong or incomplete, is not verified intelligence or proof of fraud, and does not assign a final risk classification.',
      'ScamSaathi does not store your message or the AI result. They stay in this browser tab memory only and are cleared when you leave the results or reload. Attachments are metadata only and are not sent for AI analysis.',
    ],
    processedPrefix: 'Message to be processed: ',
    processedSuffix:
      ' from the field above (language auto-detect). Only the message text is sent; attachments are not sent.',
    checkboxLabel:
      'I understand and consent to sending this message to Sarvam AI for analysis',
    requiredError: 'Confirm your consent before sending the message for AI analysis.',
    translatedCallout:
      'Analysis input: translated text (Sarvam Mayura). Sarvam 105B will analyze the translated text in the Translation Result section above, not your original message. Your original message stays preserved as Observed Facts and is not silently replaced.',
    translatedParagraphs: [
      'Analyzing translated text sends that text to an external AI service. When you click Analyze Message with Sarvam AI, the translated text shown in the Translation Result section is sent from your browser to the ScamSaathi backend and then forwarded to Sarvam AI (an external service) using the sarvam-105b model. Sarvam AI processes it under its own terms and data-retention settings.',
      'No automatic redaction is applied before sending. This is not an anonymisation guarantee. Remove OTPs, passwords, PINs, card or account numbers, and other personal details you do not want processed; the analysis uses the translated text exactly as returned by Sarvam Mayura.',
      'The result is AI-generated analytical assistance. It may be wrong or incomplete, is not verified intelligence or proof of fraud, and does not assign a final risk classification. Automated translation may also contain errors.',
      'ScamSaathi does not store your original message, translation, or AI result. They stay in this browser tab memory only and are cleared when you leave the results or reload. Your original message remains preserved as Observed Facts; attachments are not sent for AI analysis.',
    ],
    translatedProcessedPrefix: 'Translated text to be processed: ',
    translatedProcessedSuffix:
      ' from the Sarvam Mayura translation above. Only the translated text is sent for AI analysis; your original message is preserved as Observed Facts. Attachments are not sent.',
    translatedCheckboxLabel:
      'I understand and consent to sending the translated text to Sarvam AI for analysis',
    translatedRequiredError:
      'Confirm your consent before sending the translated text for AI analysis.',
  },
  aiError: {
    heading: 'AI analysis could not be completed',
    referencePrefix: 'Reference: ',
    noFallbackNote:
      'Your message was not submitted and no demo result was substituted. You can edit the message or retry manually.',
    retryLabel: 'Try Again',
    retryingLabel: 'Retrying...',
  },
  actions: {
    disclaimer:
      'Investigation results are evidence-based assessments, not guarantees of safety or fraud.',
    aiDisclaimer:
      'AI-generated observations are analytical assistance only, not verified intelligence or a final risk classification.',
    clearLabel: 'Clear Form',
    submitLabel: 'Investigate Artifact',
    loadingLabel: 'Analyzing artifact...',
    loadingAnnouncement: 'Analyzing artifact. Preparing a demonstration investigation preview.',
    aiSubmitLabel: 'Analyze Message with Sarvam AI',
    aiLoadingLabel: 'Analyzing message with Sarvam AI...',
    aiLoadingAnnouncement:
      'Sending your message for AI analysis. Results are AI-generated and unverified.',
  },
  guidelines: {
    sectionLabel: 'Investigation guidelines and supported formats',
    typesTitle: 'Supported Investigation Types',
    typesBody:
      'Submit suspicious web URLs, SMS or WhatsApp messages, email sender addresses and headers, or unknown phone numbers for structured analysis.',
    formatsTitle: 'Accepted File Formats',
    formatsBefore: 'Attach screenshots (',
    formatsScreenshot: 'PNG, JPG, WebP',
    formatsBetweenScreenshot: '), documents (',
    formatsDocument: 'PDF, TXT, EML',
    formatsBetweenDocument: '), or voice recordings (',
    formatsAudio: 'MP3, WAV, M4A',
    formatsAfter: ') up to 25 MB.',
    worksTitle: 'How Investigation Works',
    worksBody:
      'In the full product, artifacts are inspected in an isolated environment to extract technical indicators, check verified intelligence references, and summarize observable risk signals. This demonstration preview performs no external checks.',
  },
  toasts: {
    formCleared: 'Investigation form cleared.',
    attachmentRemoved: 'Attachment removed.',
    attachedLocally: 'Attached locally (demonstration only).',
    skippedFiles:
      'Some files were not attached. Use PNG, JPG, WebP, PDF, TXT, EML, MP3, WAV, or M4A files up to 25 MB each.',
  },
} as const;

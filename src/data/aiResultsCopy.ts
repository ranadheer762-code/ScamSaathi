/**
 * Copy for Phase 19 Sarvam 105B message analysis results. Kept separate from synthetic
 * demonstration copy so AI-generated output is never confused with demo fixtures.
 */

export const aiResultsCopy = {
  headerChip: 'Sarvam AI Analysis',
  headerStatus: 'AI-generated (unverified)',
  headerMetaPrefix: 'Model: ',
  pageDescription:
    'Review the submitted message, AI-generated analytical observations, and evidence lanes. Model output is unverified analytical assistance, not a final risk classification or verified intelligence.',
  pageDescriptionTranslated:
    'Review the original submitted message, the Sarvam Mayura translated input used for analysis, AI-generated observations, and evidence lanes. Translation and model output are unverified analytical assistance, not a final risk classification or verified intelligence.',
  headerTranslatedMetaSuffix: ' · Analysis input: Translated text (Sarvam Mayura)',
  noticeLead: 'AI-generated analysis.',
  noticeBody:
    'Sarvam 105B produced the analytical observations below from the message you submitted. Model output may be inaccurate or incomplete, is not verified intelligence or proof of fraud, and does not assign a final risk classification. Sender identity, links, external sources, and community reports were not checked.',
  maskingNote:
    'AI-generated text is displayed as plain text with best-effort masking of URLs, emails, phone numbers, and long digit runs. Masking is not a guarantee of complete anonymisation.',
  summaryHeading: 'AI Analytical Summary',
  aiGeneratedBadge: 'AI GENERATED',
  noRiskAssigned: 'No final risk classification assigned',
  providerLabel: 'Provider',
  modelLabel: 'Model',
  aiGeneratedLabel: 'AI-generated',
  aiGeneratedValue: 'Yes - unverified analytical assistance',
  observedHeading: 'Observed Facts',
  observedTag: 'Submitted by you',
  observedDescription:
    'The message text below is exactly what you supplied in this browser tab. No model-generated interpretation or external verification is included in this lane.',
  observedFootnote:
    'Shown from in-memory session state only. It is not stored in the URL, browser history state, localStorage, or sessionStorage, and it is cleared when you leave this page or reload. Attachments were not uploaded or sent for AI analysis.',
  observationsHeading: 'Analytical Observations (AI-Generated)',
  observationsTag: 'Unverified AI output',
  observationsEmpty: 'The model did not return any additional observations.',
  evidencePrefix: 'Message evidence: ',
  indicatorsHeading: 'Potential Scam Indicators',
  indicatorsEmpty:
    'The model did not identify specific potential scam indicators in this message. This does not mean the message is harmless or legitimate; treat it cautiously and verify independently.',
  excerptPrefix: 'Message excerpt: ',
  noExcerpt: 'No direct excerpt returned.',
  precautionsHeading: 'Recommended Precautions',
  limitationsHeading: 'Limitations & Uncertainty',
  lanesHeading: 'Evidence Lanes (Kept Separate)',
  lanesNote:
    'Observed facts, AI-generated analytical observations, external verified intelligence, and unverified community claims remain separate.',
  laneTitles: {
    observed: 'Observed Facts',
    analytical: 'Analytical Observations (AI-Generated)',
    external: 'External Verified Intelligence',
    community: 'Unverified Community Claims',
  },
  laneObservedBody:
    'Contains only the message text supplied by you in this browser tab, shown above. No model interpretation is mixed into this lane.',
  laneObservedTranslatedBody:
    'Contains only the original message text supplied by you in this browser tab, shown above. No model interpretation or translation is mixed into this lane; the AI analysis was based on a translated version of this message.',
  laneAnalyticalBody:
    'Contains AI-generated analytical observations from the configured Sarvam model. This is unverified analytical assistance that may be wrong, is not proof of fraud, and does not assign a final risk classification.',
  laneAnalyticalTranslatedBody:
    'Contains AI-generated analytical observations from the configured Sarvam model, based on translated text produced by Sarvam Mayura. This is unverified analytical assistance that may be wrong, is not proof of fraud, and does not assign a final risk classification.',
  laneExternalBody:
    'Not checked. Sarvam 105B is a language model; no external registry, advisory, bank, government authority, police authority, or threat-intelligence source was queried or confirmed.',
  laneCommunityBody:
    'Not connected. No community reports were retrieved, created, or treated as verified for this analysis.',
  translatedAnalysisNotice:
    'Analysis based on translated text. Sarvam 105B analyzed the Sarvam Mayura translation of the message, not the original text. Automated translation may contain errors and does not establish the meaning of the original message. Your original message is preserved unchanged under Observed Facts.',
  analysisInputLabel: 'Analysis input',
  analysisInputOriginal: 'Original message',
  analysisInputTranslated: 'Translated text (Sarvam Mayura)',
  observedTranslatedNote:
    'You chose to analyze a translated version of this message. The original text above is preserved unchanged as your user-provided evidence; the AI analysis was run on the Sarvam Mayura translation shown under Analytical Observations.',
  translatedInputHeading: 'Translated Input Analyzed',
  translatedInputTag: 'Sarvam Mayura translation',
  translatedInputDescription:
    'Sarvam 105B analyzed the translated text below, produced by Sarvam Mayura from your original message. The original message remains preserved under Observed Facts. Automated translation may contain errors and does not establish the meaning of the original message.',
  translatedInputMetaPrefix: 'Detected source',
  translatedInputMetaTargetPrefix: 'Target',
  translatedInputMetaModelPrefix: 'Translation model',
  metadataAriaLabel: 'AI analysis metadata',
  metadataHeading: 'AI Analysis Metadata',
  metadataHint: 'Technical details',
  metadataLabels: {
    id: 'Investigation ID',
    type: 'Artifact Type',
    status: 'Analysis Status',
    provider: 'Provider',
    model: 'Model',
    aiGenerated: 'AI-Generated',
    analysisInput: 'Analysis Input',
    translationModel: 'Translation Model',
    translationLanguages: 'Translation Languages',
    requestId: 'Request Reference',
    dataHandling: 'Data Handling',
    externalChecks: 'External Checks',
  },
  metadataValues: {
    type: 'Message',
    status: 'AI-generated observations only - no final risk classification assigned',
    provider: 'Sarvam',
    aiGenerated: 'Yes (unverified)',
    analysisInputOriginal: 'Original message',
    analysisInputTranslated: 'Translated text (Sarvam Mayura)',
    dataHandling:
      'Held in this browser tab memory only. Not persisted; original message, any translation, and AI result are cleared when leaving this page or reloading.',
    externalChecks: 'Not checked',
  },
  unavailableHeading: 'AI analysis result unavailable',
  unavailableBody:
    'AI-generated results are held only in this browser tab memory and are cleared when you leave the results page or reload. Run a new message analysis to continue. No stored or fabricated analysis is shown.',
  unavailableCta: 'Run New Analysis',
} as const;

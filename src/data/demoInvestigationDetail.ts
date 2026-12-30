/**
 * Typed synthetic demonstration records for the Investigation Detail screen.
 *
 * Every record here is a frontend fixture created for interface preview. No investigation was
 * performed, no evidence was inspected, and no external advisory, registry, or community source
 * was queried. Final risk classifications are limited to the approved vocabulary. Identifiers in
 * fixtures are masked samples, and external/community evidence lanes are kept explicitly empty
 * or marked unverified so nothing is presented as a real finding.
 *
 * Layout and labels mirror the approved Stitch Investigation Detail reference
 * (scamsaathi_investigation_detail / _tablet / _mobile). Do not edit the Stitch export.
 */

import type { RiskClassification } from '@/data/demoOverview';

export type DetailArtifactType = 'url' | 'phone' | 'email' | 'domain';

export const detailArtifactTypeLabels: Record<DetailArtifactType, string> = {
  url: 'URL',
  phone: 'Phone Number',
  email: 'Email',
  domain: 'Domain',
};

/** Case-management workflow statuses, always suffixed with (Demo) to avoid real-case claims. */
export const caseStatusOptions = [
  'Completed (Demo)',
  'Requires Review (Demo)',
  'Processing (Demo)',
  'Failed (Demo)',
] as const;

export type CaseStatus = (typeof caseStatusOptions)[number];

export interface DetailSubmission {
  method: string;
  timestamp: string;
  attachmentName: string;
  attachmentSize: string;
  privacy: string;
  previewLabel: string;
  previewText: string;
}

export interface DetailExtractedArtifact {
  id: string;
  type: string;
  value: string;
  redaction: string;
}

export type DetailSeverity = 'Elevated' | 'Moderate';
export type DetailConfidence = 'High' | 'Moderate';

export interface DetailFinding {
  id: string;
  indicator: string;
  evidence: string;
  severity: DetailSeverity;
  confidence: DetailConfidence;
  explanation: string;
}

export interface DetailEvidenceLanes {
  observedFacts: string;
  analytical: string;
  external: string;
  community: string;
}

export interface DetailTimelineEvent {
  id: string;
  title: string;
  description: string;
  timestamp: string;
}

export interface DetailNote {
  id: string;
  author: string;
  timestamp: string;
  text: string;
}

export interface DetailRelatedCase {
  id: string;
  sharedIndicator: string;
  whyRelated: string;
  risk: RiskClassification;
  date: string;
}

export interface DemoInvestigationDetailRecord {
  id: string;
  artifactType: DetailArtifactType;
  artifact: string;
  risk: RiskClassification;
  status: CaseStatus;
  evidenceStrength: string;
  createdLabel: string;
  updatedLabel: string;
  submission: DetailSubmission;
  extracted: DetailExtractedArtifact[];
  findings: DetailFinding[];
  lanes: DetailEvidenceLanes;
  timeline: DetailTimelineEvent[];
  notes: DetailNote[];
  related: DetailRelatedCase[];
}

interface LaneInput {
  artifactTypeLabel: string;
  artifact: string;
  risk: RiskClassification;
  indicatorCount: number;
  observed?: string;
  communityNote?: string;
}

function buildLanes({ artifactTypeLabel, artifact, risk, indicatorCount, observed, communityNote }: LaneInput): DetailEvidenceLanes {
  const indicatorWord = indicatorCount === 1 ? 'indicator' : 'indicators';
  return {
    observedFacts:
      observed ??
      `Submitted artifact: ${artifactTypeLabel.toLowerCase()} (${artifact}) with masked identifiers in this synthetic fixture. Only the entered artifact, its type, and the local attachment reference are observed facts.`,
    analytical: `Synthetic demonstration only: ${indicatorCount} illustrative ${indicatorWord} paired with the ${risk} layout state. No automated or human analysis was performed.`,
    external:
      'Not queried. No external registry, feed, or advisory source was contacted or matched for this synthetic record.',
    community:
      communityNote ??
      'None connected. No community reports were retrieved, and unverified community claims are never treated as confirmed or as proof of fraud.',
  };
}

interface TimelineInput {
  id: string;
  count: number;
  risk: RiskClassification;
  status: CaseStatus;
  createdLabel: string;
  assessedLabel: string;
  updatedLabel: string;
  community?: boolean;
}

function buildTimeline({
  id,
  count,
  risk,
  status,
  createdLabel,
  assessedLabel,
  updatedLabel,
  community = false,
}: TimelineInput): DetailTimelineEvent[] {
  const indicatorWord = count === 1 ? 'indicator' : 'indicators';
  const events: DetailTimelineEvent[] = [
    {
      id: `${id}-tl-review`,
      title: 'Demo review state set',
      description: `Reference status ${status} recorded in fixture data. No real triage or analyst review occurred.`,
      timestamp: updatedLabel,
    },
    {
      id: `${id}-tl-assessment`,
      title: 'Synthetic assessment prepared',
      description: `${risk} layout state paired with ${count} illustrative ${indicatorWord}; no real analysis was performed.`,
      timestamp: assessedLabel,
    },
  ];

  if (community) {
    events.push({
      id: `${id}-tl-community`,
      title: 'Unverified community claim recorded',
      description: 'Synthetic community report marked unverified and awaiting review; never treated as confirmed.',
      timestamp: createdLabel,
    });
  }

  events.push(
    {
      id: `${id}-tl-lanes`,
      title: 'Evidence lanes separated',
      description: 'Observed artifact facts, synthetic findings, external lane, and community lane kept distinct in this fixture.',
      timestamp: createdLabel,
    },
    {
      id: `${id}-tl-submitted`,
      title: 'Submitted artifact recorded',
      description: 'Masked artifact and local attachment reference added to the synthetic fixture.',
      timestamp: createdLabel,
    },
    {
      id: `${id}-tl-created`,
      title: 'Demo record created',
      description: `Synthetic investigation record ${id} prepared for the interface preview.`,
      timestamp: createdLabel,
    },
  );

  return events;
}

export const demoInvestigationDetailRecords: DemoInvestigationDetailRecord[] = [
  {
    id: 'INV-2026-0394',
    artifactType: 'url',
    artifact: 'https://parcel-fee-redelivery[.]com/track?ref=pkg_****41',
    risk: 'High Risk',
    status: 'Completed (Demo)',
    evidenceStrength: 'Synthetic illustration · 3 demo indicators',
    createdLabel: 'Dec 22, 2026 · 09:14 UTC (Demo)',
    updatedLabel: 'Dec 24, 2026 · 14:05 UTC (Demo)',
    submission: {
      method: 'Manual URL & SMS Capture (Demo)',
      timestamp: 'Dec 22, 2026 · 09:14:22 UTC (Demo)',
      attachmentName: 'courier-sms-capture.txt',
      attachmentSize: '1.4 KB · Demo',
      privacy: 'Recipient phone & tracking token masked',
      previewLabel: 'Synthetic Redacted Attachment Preview — courier-sms-capture.txt',
      previewText:
        '"Parcel #PKG-****41 is held at customs. Confirm redelivery fee ($2.95) within 12 hours at https://parcel-fee-redelivery[.]com/track?ref=pkg_****41 or item will be returned." (synthetic sample)',
    },
    extracted: [
      {
        id: '0394-ex-url',
        type: 'URL',
        value: 'https://parcel-fee-redelivery[.]com/track?ref=pkg_****41',
        redaction: 'Query token masked',
      },
      {
        id: '0394-ex-domain',
        type: 'Domain',
        value: 'parcel-fee-redelivery[.]com',
        redaction: 'Public host',
      },
      {
        id: '0394-ex-phone',
        type: 'Phone Number',
        value: '+91-98200-****2',
        redaction: 'Sender SMS origin masked',
      },
    ],
    findings: [
      {
        id: '0394-f-domain',
        indicator: 'Impersonated courier domain',
        evidence: 'Host uses a parcel-fee-redelivery pattern with billing keywords (synthetic sample)',
        severity: 'Elevated',
        confidence: 'High',
        explanation:
          'Illustrates a lookalike courier domain pattern. No registration record or ownership lookup was performed.',
      },
      {
        id: '0394-f-lure',
        indicator: 'Low-fee credential lure',
        evidence: '"Confirm redelivery fee ($2.95)" requests card and CVV (synthetic sample)',
        severity: 'Elevated',
        confidence: 'High',
        explanation:
          'Illustrates how a small fee can lower skepticism while collecting payment details. Demonstration content only.',
      },
      {
        id: '0394-f-origin',
        indicator: 'Sender origin pattern',
        evidence: 'Originating sender number masked as +91-98200-****2 (synthetic sample)',
        severity: 'Moderate',
        confidence: 'Moderate',
        explanation:
          'Illustrates how a sender number can be correlated across lures. No telecom or advisory lookup was performed.',
      },
    ],
    lanes: buildLanes({
      artifactTypeLabel: 'URL',
      artifact: 'https://parcel-fee-redelivery[.]com/track?ref=pkg_****41',
      risk: 'High Risk',
      indicatorCount: 3,
      observed:
        'Submitted artifact: a masked courier-redelivery URL with synthetic attachment courier-sms-capture.txt. Only the entered artifact, masked identifiers, and local attachment reference are observed facts.',
    }),
    timeline: buildTimeline({
      id: 'INV-2026-0394',
      count: 3,
      risk: 'High Risk',
      status: 'Completed (Demo)',
      createdLabel: 'Dec 22, 2026 · 09:14 UTC (Demo)',
      assessedLabel: 'Dec 22, 2026 · 09:15 UTC (Demo)',
      updatedLabel: 'Dec 24, 2026 · 14:05 UTC (Demo)',
    }),
    notes: [
      {
        id: '0394-note-1',
        author: 'Demo User (Demo)',
        timestamp: 'Dec 23, 2026 · 11:40 UTC (Demo)',
        text: 'Synthetic note: example follow-up reminder for this demonstration record. No real analyst review, verification, or advisory link occurred.',
      },
    ],
    related: [
      {
        id: 'INV-2026-0361',
        sharedIndicator: 'parcel-fee-redelivery[.]com',
        whyRelated: 'Shares the same masked lookalike courier domain in this synthetic dataset.',
        risk: 'High Risk',
        date: 'Dec 16, 2026 (Demo)',
      },
      {
        id: 'INV-2026-0318',
        sharedIndicator: '+91-98200-****2',
        whyRelated: 'Shares the same masked sender number in this synthetic dataset.',
        risk: 'Suspicious',
        date: 'Dec 09, 2026 (Demo)',
      },
    ],
  },
  {
    id: 'INV-2026-0418',
    artifactType: 'url',
    artifact: 'pay-verify-billing[.]net',
    risk: 'High Risk',
    status: 'Completed (Demo)',
    evidenceStrength: 'Synthetic illustration · 3 demo indicators',
    createdLabel: 'Dec 16, 2026 · 10:05 UTC (Demo)',
    updatedLabel: 'Dec 24, 2026 · 14:10 UTC (Demo)',
    submission: {
      method: 'Quick Actions · URL (Demo)',
      timestamp: 'Dec 16, 2026 · 10:05:41 UTC (Demo)',
      attachmentName: 'billing-portal-capture.txt',
      attachmentSize: '0.9 KB · Demo',
      privacy: 'Account & payment identifiers masked',
      previewLabel: 'Synthetic Redacted Attachment Preview — billing-portal-capture.txt',
      previewText:
        '"Final notice: verify your billing details within 2 hours at https://pay-verify-billing[.]net/login?ref=acct_****92 or service will be disconnected." (synthetic sample)',
    },
    extracted: [
      {
        id: '0418-ex-url',
        type: 'URL',
        value: 'https://pay-verify-billing[.]net/login?ref=acct_****92',
        redaction: 'Query token masked',
      },
      {
        id: '0418-ex-domain',
        type: 'Domain',
        value: 'pay-verify-billing[.]net',
        redaction: 'Public host',
      },
    ],
    findings: [
      {
        id: '0418-f-domain',
        indicator: 'Lookalike utility billing domain',
        evidence: 'Host combines billing keywords in a hyphenated domain (synthetic sample)',
        severity: 'Elevated',
        confidence: 'High',
        explanation:
          'Illustrates a lookalike billing-domain pattern. No registration or ownership lookup was performed.',
      },
      {
        id: '0418-f-urgency',
        indicator: 'Urgent disconnection wording',
        evidence: '"Service disconnection in 2 hours" (synthetic sample)',
        severity: 'Elevated',
        confidence: 'High',
        explanation:
          'Illustrates artificial time pressure often used to rush a decision. Demonstration content only.',
      },
      {
        id: '0418-f-credential',
        indicator: 'Credential collection prompt',
        evidence: 'Synthetic sample requests account and payment details',
        severity: 'Moderate',
        confidence: 'Moderate',
        explanation:
          'Illustrates a payment-credential lure. No page or form was retrieved or inspected.',
      },
    ],
    lanes: buildLanes({
      artifactTypeLabel: 'URL',
      artifact: 'pay-verify-billing[.]net',
      risk: 'High Risk',
      indicatorCount: 3,
      observed:
        'Submitted artifact: the masked domain pay-verify-billing[.]net with synthetic attachment billing-portal-capture.txt. Only the entered artifact, masked identifiers, and local attachment reference are observed facts.',
    }),
    timeline: buildTimeline({
      id: 'INV-2026-0418',
      count: 3,
      risk: 'High Risk',
      status: 'Completed (Demo)',
      createdLabel: 'Dec 16, 2026 · 10:05 UTC (Demo)',
      assessedLabel: 'Dec 16, 2026 · 10:06 UTC (Demo)',
      updatedLabel: 'Dec 24, 2026 · 14:10 UTC (Demo)',
    }),
    notes: [
      {
        id: '0418-note-1',
        author: 'Demo User (Demo)',
        timestamp: 'Dec 17, 2026 · 09:20 UTC (Demo)',
        text: 'Synthetic note: utility-billing demo record used for layout preview. No real domain, payment page, or advisory was checked.',
      },
    ],
    related: [],
  },
  {
    id: 'INV-2026-0417',
    artifactType: 'phone',
    artifact: '+1-800-555-0194',
    risk: 'Suspicious',
    status: 'Requires Review (Demo)',
    evidenceStrength: 'Synthetic illustration · 2 demo indicators',
    createdLabel: 'Dec 20, 2026 · 08:40 UTC (Demo)',
    updatedLabel: 'Dec 24, 2026 · 13:55 UTC (Demo)',
    submission: {
      method: 'Quick Actions · Phone (Demo)',
      timestamp: 'Dec 20, 2026 · 08:40:12 UTC (Demo)',
      attachmentName: 'callback-notes.txt',
      attachmentSize: '0.6 KB · Demo',
      privacy: 'Caller number masked as synthetic sample',
      previewLabel: 'Synthetic Redacted Attachment Preview — callback-notes.txt',
      previewText:
        'Caller claimed to be a courier desk and requested a callback payment. This is a synthetic note with no real caller, account, or call record.',
    },
    extracted: [
      {
        id: '0417-ex-phone',
        type: 'Phone Number',
        value: '+1-800-555-0194',
        redaction: 'Synthetic sample number',
      },
    ],
    findings: [
      {
        id: '0417-f-callback',
        indicator: 'Unsolicited callback prompt',
        evidence: '"Return the call to arrange redelivery" (synthetic sample)',
        severity: 'Moderate',
        confidence: 'Moderate',
        explanation:
          'Illustrates a callback lure. No call activity, carrier data, or ownership lookup was performed.',
      },
      {
        id: '0417-f-claim',
        indicator: 'Unverified community claim',
        evidence: 'Synthetic community report referenced this number (unverified)',
        severity: 'Moderate',
        confidence: 'Moderate',
        explanation:
          'The claim is unverified and is never treated as confirmed or as proof of fraud.',
      },
    ],
    lanes: buildLanes({
      artifactTypeLabel: 'Phone Number',
      artifact: '+1-800-555-0194',
      risk: 'Suspicious',
      indicatorCount: 2,
      observed:
        'Submitted artifact: phone number +1-800-555-0194 with synthetic attachment callback-notes.txt. Only the entered number, masked metadata, and local attachment reference are observed facts.',
      communityNote:
        'One unverified synthetic community claim is referenced in the Overview demonstration. It is not confirmed, and report volume is never treated as proof of fraud.',
    }),
    timeline: buildTimeline({
      id: 'INV-2026-0417',
      count: 2,
      risk: 'Suspicious',
      status: 'Requires Review (Demo)',
      createdLabel: 'Dec 20, 2026 · 08:40 UTC (Demo)',
      assessedLabel: 'Dec 20, 2026 · 08:41 UTC (Demo)',
      updatedLabel: 'Dec 24, 2026 · 13:55 UTC (Demo)',
      community: true,
    }),
    notes: [
      {
        id: '0417-note-1',
        author: 'Demo User (Demo)',
        timestamp: 'Dec 21, 2026 · 10:05 UTC (Demo)',
        text: 'Synthetic note: the referenced community claim remains unverified in this preview; no analyst review has occurred.',
      },
    ],
    related: [],
  },
  {
    id: 'INV-2026-0415',
    artifactType: 'email',
    artifact: 'support@parcel-fee-track[.]com',
    risk: 'High Risk',
    status: 'Completed (Demo)',
    evidenceStrength: 'Synthetic illustration · 3 demo indicators',
    createdLabel: 'Dec 18, 2026 · 15:22 UTC (Demo)',
    updatedLabel: 'Dec 24, 2026 · 14:00 UTC (Demo)',
    submission: {
      method: 'Quick Actions · Email (Demo)',
      timestamp: 'Dec 18, 2026 · 15:22:08 UTC (Demo)',
      attachmentName: 'email-headers-redacted.txt',
      attachmentSize: '1.1 KB · Demo',
      privacy: 'Sender personal name & recipient address masked',
      previewLabel: 'Synthetic Redacted Attachment Preview — email-headers-redacted.txt',
      previewText:
        'From: support@parcel-fee-track[.]com\nSubject: Redelivery fee pending (synthetic sample)\nHeaders redacted for this demonstration preview.',
    },
    extracted: [
      {
        id: '0415-ex-email',
        type: 'Email Address',
        value: 'support@parcel-fee-track[.]com',
        redaction: 'Synthetic sender address',
      },
      {
        id: '0415-ex-domain',
        type: 'Domain',
        value: 'parcel-fee-track[.]com',
        redaction: 'Public host',
      },
    ],
    findings: [
      {
        id: '0415-f-sender',
        indicator: 'Spoofed courier sender address',
        evidence: 'Sender domain uses a parcel-fee-track pattern (synthetic sample)',
        severity: 'Elevated',
        confidence: 'High',
        explanation:
          'Illustrates a lookalike sender-domain pattern. No header authentication or sender lookup was performed.',
      },
      {
        id: '0415-f-fee',
        indicator: 'Urgent fee request',
        evidence: '"Redelivery fee pending — pay within 12 hours" (synthetic sample)',
        severity: 'Elevated',
        confidence: 'High',
        explanation:
          'Illustrates urgency and payment pressure in an email lure. Demonstration content only.',
      },
      {
        id: '0415-f-link',
        indicator: 'Masked link in message body',
        evidence: 'Body contains a shortened payment link (synthetic sample)',
        severity: 'Moderate',
        confidence: 'Moderate',
        explanation:
          'Illustrates a link-obfuscation pattern. No link was opened or checked.',
      },
    ],
    lanes: buildLanes({
      artifactTypeLabel: 'Email',
      artifact: 'support@parcel-fee-track[.]com',
      risk: 'High Risk',
      indicatorCount: 3,
      observed:
        'Submitted artifact: masked sender support@parcel-fee-track[.]com with synthetic attachment email-headers-redacted.txt. Only the entered sender, masked metadata, and local attachment reference are observed facts.',
    }),
    timeline: buildTimeline({
      id: 'INV-2026-0415',
      count: 3,
      risk: 'High Risk',
      status: 'Completed (Demo)',
      createdLabel: 'Dec 18, 2026 · 15:22 UTC (Demo)',
      assessedLabel: 'Dec 18, 2026 · 15:23 UTC (Demo)',
      updatedLabel: 'Dec 24, 2026 · 14:00 UTC (Demo)',
    }),
    notes: [
      {
        id: '0415-note-1',
        author: 'Demo User (Demo)',
        timestamp: 'Dec 19, 2026 · 12:10 UTC (Demo)',
        text: 'Synthetic note: email fixture used for layout preview. No headers, links, or external sources were checked.',
      },
    ],
    related: [],
  },
  {
    id: 'INV-2026-0412',
    artifactType: 'domain',
    artifact: 'accounts.legit-bank[.]in',
    risk: 'Low Evidence of Risk',
    status: 'Completed (Demo)',
    evidenceStrength: 'Synthetic illustration · 1 demo indicator',
    createdLabel: 'Dec 21, 2026 · 11:30 UTC (Demo)',
    updatedLabel: 'Dec 24, 2026 · 13:40 UTC (Demo)',
    submission: {
      method: 'Quick Actions · URL (Demo)',
      timestamp: 'Dec 21, 2026 · 11:30:27 UTC (Demo)',
      attachmentName: 'domain-check-notes.txt',
      attachmentSize: '0.5 KB · Demo',
      privacy: 'No personal identifiers present',
      previewLabel: 'Synthetic Redacted Attachment Preview — domain-check-notes.txt',
      previewText:
        'Domain check note: no personal identifiers are stored in this synthetic fixture.',
    },
    extracted: [
      {
        id: '0412-ex-domain',
        type: 'Domain',
        value: 'accounts.legit-bank[.]in',
        redaction: 'Public host',
      },
      {
        id: '0412-ex-url',
        type: 'URL',
        value: 'https://accounts.legit-bank[.]in/login',
        redaction: 'Synthetic sample path',
      },
    ],
    findings: [
      {
        id: '0412-f-keyword',
        indicator: 'Brand-like domain keyword',
        evidence: 'Host combines "accounts" and "bank" keywords (synthetic sample)',
        severity: 'Moderate',
        confidence: 'Moderate',
        explanation:
          'Illustrates a brand-keyword pattern only. This single observation is limited evidence and is not a verdict of safety.',
      },
    ],
    lanes: buildLanes({
      artifactTypeLabel: 'Domain',
      artifact: 'accounts.legit-bank[.]in',
      risk: 'Low Evidence of Risk',
      indicatorCount: 1,
      observed:
        'Submitted artifact: the masked domain accounts.legit-bank[.]in with synthetic attachment domain-check-notes.txt. Only the entered domain, masked metadata, and local attachment reference are observed facts.',
      communityNote:
        'None connected. No community reports were retrieved; limited synthetic evidence is never presented as a safety verdict.',
    }),
    timeline: buildTimeline({
      id: 'INV-2026-0412',
      count: 1,
      risk: 'Low Evidence of Risk',
      status: 'Completed (Demo)',
      createdLabel: 'Dec 21, 2026 · 11:30 UTC (Demo)',
      assessedLabel: 'Dec 21, 2026 · 11:31 UTC (Demo)',
      updatedLabel: 'Dec 24, 2026 · 13:40 UTC (Demo)',
    }),
    notes: [
      {
        id: '0412-note-1',
        author: 'Demo User (Demo)',
        timestamp: 'Dec 22, 2026 · 09:05 UTC (Demo)',
        text: 'Synthetic note: limited-evidence layout preview only; Low Evidence of Risk is not a safety verdict.',
      },
    ],
    related: [],
  },
  {
    id: 'INV-2026-0361',
    artifactType: 'url',
    artifact: 'https://parcel-fee-redelivery[.]com/track?ref=pkg_****09',
    risk: 'High Risk',
    status: 'Completed (Demo)',
    evidenceStrength: 'Synthetic illustration · 3 demo indicators',
    createdLabel: 'Dec 12, 2026 · 10:02 UTC (Demo)',
    updatedLabel: 'Dec 24, 2026 · 13:30 UTC (Demo)',
    submission: {
      method: 'Manual URL Capture (Demo)',
      timestamp: 'Dec 12, 2026 · 10:02:18 UTC (Demo)',
      attachmentName: 'courier-sms-capture-0361.txt',
      attachmentSize: '1.2 KB · Demo',
      privacy: 'Tracking token & sender number masked',
      previewLabel: 'Synthetic Redacted Attachment Preview — courier-sms-capture-0361.txt',
      previewText:
        '"Parcel #PKG-****09 is held at customs. Confirm redelivery fee ($2.95) within 12 hours at https://parcel-fee-redelivery[.]com/track?ref=pkg_****09." (synthetic sample)',
    },
    extracted: [
      {
        id: '0361-ex-url',
        type: 'URL',
        value: 'https://parcel-fee-redelivery[.]com/track?ref=pkg_****09',
        redaction: 'Query token masked',
      },
      {
        id: '0361-ex-domain',
        type: 'Domain',
        value: 'parcel-fee-redelivery[.]com',
        redaction: 'Public host',
      },
    ],
    findings: [
      {
        id: '0361-f-domain',
        indicator: 'Impersonated courier domain',
        evidence: 'Host uses the parcel-fee-redelivery pattern (synthetic sample)',
        severity: 'Elevated',
        confidence: 'High',
        explanation:
          'Illustrates a lookalike courier domain pattern seen in an earlier synthetic record. No lookup was performed.',
      },
      {
        id: '0361-f-lure',
        indicator: 'Low-fee credential lure',
        evidence: '"Confirm redelivery fee ($2.95)" requests card and CVV (synthetic sample)',
        severity: 'Elevated',
        confidence: 'High',
        explanation:
          'Illustrates a small-fee payment lure. Demonstration content only.',
      },
      {
        id: '0361-f-origin',
        indicator: 'Repeated sender origin',
        evidence: 'Masked sender origin matches another synthetic sample',
        severity: 'Moderate',
        confidence: 'Moderate',
        explanation:
          'Illustrates cross-record correlation in this synthetic dataset. No telecom lookup was performed.',
      },
    ],
    lanes: buildLanes({
      artifactTypeLabel: 'URL',
      artifact: 'https://parcel-fee-redelivery[.]com/track?ref=pkg_****09',
      risk: 'High Risk',
      indicatorCount: 3,
      observed:
        'Submitted artifact: a masked courier-redelivery URL with synthetic attachment courier-sms-capture-0361.txt. Only the entered artifact, masked identifiers, and local attachment reference are observed facts.',
    }),
    timeline: buildTimeline({
      id: 'INV-2026-0361',
      count: 3,
      risk: 'High Risk',
      status: 'Completed (Demo)',
      createdLabel: 'Dec 12, 2026 · 10:02 UTC (Demo)',
      assessedLabel: 'Dec 12, 2026 · 10:03 UTC (Demo)',
      updatedLabel: 'Dec 24, 2026 · 13:30 UTC (Demo)',
    }),
    notes: [
      {
        id: '0361-note-1',
        author: 'Demo User (Demo)',
        timestamp: 'Dec 13, 2026 · 09:15 UTC (Demo)',
        text: 'Synthetic note: earlier parcel-fee fixture linked to INV-2026-0394 in this demonstration dataset.',
      },
    ],
    related: [
      {
        id: 'INV-2026-0394',
        sharedIndicator: 'parcel-fee-redelivery[.]com',
        whyRelated: 'Shares the same masked lookalike courier domain in this synthetic dataset.',
        risk: 'High Risk',
        date: 'Dec 22, 2026 (Demo)',
      },
    ],
  },
  {
    id: 'INV-2026-0318',
    artifactType: 'phone',
    artifact: '+91-98200-****2',
    risk: 'Suspicious',
    status: 'Completed (Demo)',
    evidenceStrength: 'Synthetic illustration · 2 demo indicators',
    createdLabel: 'Dec 05, 2026 · 09:45 UTC (Demo)',
    updatedLabel: 'Dec 24, 2026 · 13:20 UTC (Demo)',
    submission: {
      method: 'Manual Phone Number (Demo)',
      timestamp: 'Dec 05, 2026 · 09:45:06 UTC (Demo)',
      attachmentName: 'caller-summary-0318.txt',
      attachmentSize: '0.4 KB · Demo',
      privacy: 'Sender number masked; no call audio stored',
      previewLabel: 'Synthetic Redacted Attachment Preview — caller-summary-0318.txt',
      previewText:
        'Synthetic caller summary: masked number referenced in a courier-fee lure. No call audio or real caller data is stored.',
    },
    extracted: [
      {
        id: '0318-ex-phone',
        type: 'Phone Number',
        value: '+91-98200-****2',
        redaction: 'Sender SMS origin masked',
      },
    ],
    findings: [
      {
        id: '0318-f-repeat',
        indicator: 'Repeated masked sender number',
        evidence: 'Same masked number appears in two synthetic samples',
        severity: 'Moderate',
        confidence: 'Moderate',
        explanation:
          'Illustrates correlation across synthetic samples; no telecom lookup was performed.',
      },
      {
        id: '0318-f-callback',
        indicator: 'Courier-fee callback request',
        evidence: '"Call back to arrange delivery" (synthetic sample)',
        severity: 'Moderate',
        confidence: 'Moderate',
        explanation:
          'Illustrates a callback lure. Demonstration content only.',
      },
    ],
    lanes: buildLanes({
      artifactTypeLabel: 'Phone Number',
      artifact: '+91-98200-****2',
      risk: 'Suspicious',
      indicatorCount: 2,
      observed:
        'Submitted artifact: masked phone number +91-98200-****2 with synthetic attachment caller-summary-0318.txt. Only the entered number, masked metadata, and local attachment reference are observed facts.',
    }),
    timeline: buildTimeline({
      id: 'INV-2026-0318',
      count: 2,
      risk: 'Suspicious',
      status: 'Completed (Demo)',
      createdLabel: 'Dec 05, 2026 · 09:45 UTC (Demo)',
      assessedLabel: 'Dec 05, 2026 · 09:46 UTC (Demo)',
      updatedLabel: 'Dec 24, 2026 · 13:20 UTC (Demo)',
    }),
    notes: [
      {
        id: '0318-note-1',
        author: 'Demo User (Demo)',
        timestamp: 'Dec 06, 2026 · 10:30 UTC (Demo)',
        text: 'Synthetic note: masked sender fixture linked to INV-2026-0394 in this demonstration dataset.',
      },
    ],
    related: [
      {
        id: 'INV-2026-0394',
        sharedIndicator: '+91-98200-****2',
        whyRelated: 'Shares the same masked sender number in this synthetic dataset.',
        risk: 'High Risk',
        date: 'Dec 22, 2026 (Demo)',
      },
    ],
  },
];

const recordById = new Map(demoInvestigationDetailRecords.map((record) => [record.id, record]));

/** Exact lookup against the fixed synthetic dataset; unknown or oversized IDs return null. */
export function getDemoInvestigationDetailRecord(
  id: string | undefined,
): DemoInvestigationDetailRecord | null {
  const normalized = (id ?? '').trim();
  if (!normalized || normalized.length > 64) return null;
  return recordById.get(normalized) ?? null;
}

/** Short, safe display label for arbitrary requested IDs (including invalid ones). */
export function formatRequestedDetailId(id: string | undefined): string {
  const normalized = (id ?? '').trim();
  if (!normalized) return 'Unknown';
  if (normalized.length > 48) return `${normalized.slice(0, 45)}…`;
  return normalized;
}

export const detailCopy = {
  title: 'Investigation Detail',
  description:
    'Review the complete evidence, assessment history, and activity associated with this investigation.',
  demoChip: 'Demonstration Data',
  demoNotice: {
    lead: 'Demonstration preview.',
    body: 'This record is a synthetic frontend fixture created for interface preview. No investigation was performed, no evidence was collected or inspected, and no external intelligence or community source was queried. Findings, statuses, notes, and links are illustrative demonstration content.',
  },
  header: {
    backLabel: 'Back to Investigation History',
    exportLabel: 'Export Investigation',
    moreLabel: 'More actions',
    createdPrefix: 'Created ',
    missingStatus: 'No record',
  },
  actions: {
    copyIdLabel: 'Copy Case ID',
    markReviewedLabel: 'Mark as Reviewed',
    archiveLabel: 'Archive Investigation',
    moreMenuLabel: 'More actions',
    exportToast:
      'Demonstration preview: export is unavailable, so no file was generated.',
    copyIdSuccess: 'Case ID copied to clipboard.',
    copyIdFailed: 'Copy failed — select the case ID shown in the header instead.',
    reviewedToast: 'Marked as reviewed in this preview only — nothing is stored.',
    alreadyReviewedToast: 'Already marked as reviewed in this preview.',
    reviewedTimelineTitle: 'Marked as reviewed',
    reviewedTimelineDescription:
      'Case marked as reviewed in this local demonstration preview. Nothing was saved.',
    statusTimelineTitle: 'Investigation status updated',
    archiveConfirmToast:
      'Demonstration preview: archive state is local only — nothing was removed or stored.',
    archiveModal: {
      title: 'Archive Investigation?',
      bodyPrefix: 'Archiving ',
      bodySuffix:
        ' in this demonstration preview would only affect local preview state. Nothing is deleted, archived, or stored, and no audit records exist.',
      cancelLabel: 'Cancel',
      confirmLabel: 'Confirm Archive',
    },
  },
  overview: {
    ariaLabel: 'Investigation summary',
    evidencePrefix: 'Evidence strength: ',
    updatedPrefix: 'Demo assessment time: ',
    labels: {
      artifact: 'Investigated Artifact',
      type: 'Artifact Type',
      risk: 'Risk Assessment',
      status: 'Investigation Status',
    },
    footer:
      'Synthetic demonstration classification only: it is not a real risk assessment, does not reflect inspected evidence or verified intelligence, and does not guarantee safety or establish fraud.',
  },
  evidence: {
    ariaLabel: 'Submitted evidence',
    heading: 'Submitted Evidence',
    privacyNote: 'PII Masked · Recipient & account identifiers redacted in these synthetic fixtures',
    eyebrow: 'Original Submitted Artifact',
    copyLabel: 'Copy',
    copiedToast: 'Submitted artifact copied to clipboard.',
    copyFailedToast: 'Copy failed — select the artifact text shown above instead.',
    expandLabel: 'Expand attachment',
    collapseLabel: 'Hide attachment',
    labels: {
      method: 'Submission Method',
      timestamp: 'Submission Timestamp',
      attachment: 'Attached File',
      privacy: 'Privacy & Redaction',
    },
    extracted: {
      caption: 'Synthetic extracted artifacts — demonstration preview',
      mobileLabel: 'Extracted artifacts (synthetic demonstration)',
      columns: {
        type: 'Extracted Type',
        value: 'Indicator Value',
        redaction: 'Redaction Status',
      },
    },
  },
  intel: {
    ariaLabel: 'Threat intelligence references',
    heading: 'Threat Intelligence References',
    helper: 'External verified intelligence lane · unverified community claims excluded',
    badge: 'External Verified Intelligence',
    title: 'No external advisory linked in this demonstration',
    status: 'Not checked',
    body: 'No external registry, feed, or advisory lookup was performed for this synthetic record, and no real advisory identifier or source is cited.',
    footer: 'Lane status: Not queried · Unverified community submissions are never included here.',
    actionLabel: 'View Advisory',
    actionHref: '/threat-intelligence',
  },
  findings: {
    ariaLabel: 'Investigation findings',
    heading: 'Investigation Findings',
    countPrefix: 'Synthetic demonstration · ',
    countOneSuffix: ' indicator',
    countSuffix: ' indicators',
    caption: 'Synthetic demonstration findings — not real analysis',
    mobileLabel: 'Investigation findings (synthetic demonstration)',
    columns: {
      indicator: 'Warning Indicator',
      evidence: 'Supporting Evidence',
      severity: 'Severity',
      confidence: 'Confidence',
      explanation: 'Explanation',
    },
    lanes: {
      observed: 'Observed Facts',
      analytical: 'Analytical Observations (Synthetic)',
      external: 'External Verified Intelligence',
      community: 'Unverified Community Claims',
    },
    mobileLabels: {
      evidence: 'Supporting Evidence',
      confidence: 'Confidence',
      explanation: 'Explanation',
    },
  },
  timeline: {
    ariaLabel: 'Investigation activity timeline',
    heading: 'Activity Timeline',
    badge: 'Demo Audit Log',
    justNow: 'Just now (Demo)',
    noteAddedTitle: 'Internal note added',
    noteAddedDescription:
      'Follow-up note recorded in this local demonstration preview. Nothing was saved.',
  },
  caseManagement: {
    ariaLabel: 'Analyst notes and case management',
    heading: 'Analyst Notes & Case Management',
    statusLabel: 'Investigation Status',
    updateStatusLabel: 'Update Status',
    markReviewedLabel: 'Mark as Reviewed',
    statusToastPrefix: 'Status set to ',
    statusToastSuffix: ' in this preview only — nothing is stored.',
    statusTimelineDescriptionPrefix: 'Status changed to ',
    statusTimelineDescriptionSuffix: ' in this local demonstration preview.',
    archivePrompt: 'Need to close or remove this case from active history?',
    archiveLabel: 'Archive Investigation',
    noteLabel: 'Add Internal Note or Follow-Up Information',
    notePlaceholder: 'Document analyst observations, follow-up verification, or case context...',
    addNoteLabel: 'Add Note',
    existingNotesLabel: 'Existing Notes',
    emptyNotes: 'No notes in this demonstration record.',
    noteAuthor: 'Demo User (Demo)',
    noteTimestamp: 'Just now (Demo)',
    noteAddedToast:
      'Internal note added to this preview only — nothing is stored.',
  },
  related: {
    ariaLabel: 'Related investigations',
    heading: 'Related Investigations',
    helper: 'Linked by shared indicators in this synthetic dataset',
    caption: 'Related synthetic demonstration investigations',
    empty: 'No related synthetic demonstration records are linked to this case.',
    actionLabel: 'View Investigation',
    columns: {
      caseId: 'Case ID',
      sharedIndicator: 'Shared Indicator',
      whyRelated: 'Why Related',
      risk: 'Risk Assessment',
      date: 'Date',
      action: 'Action',
    },
    mobileLabels: {
      sharedIndicator: 'Shared Indicator',
      whyRelated: 'Why Related',
      date: 'Date',
    },
  },
  missing: {
    ariaLabel: 'Investigation record unavailable',
    heading: 'Investigation record unavailable',
    body: 'No synthetic demonstration record exists for this ID. Demonstration records exist for a fixed set of synthetic case IDs; new investigation submissions are not stored and do not create detail records. No real investigation data was queried.',
    backLabel: 'Back to Investigation History',
    overviewLabel: 'Go to Overview',
  },
} as const;

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Button, Checkbox, Modal, Select, Textarea, useToast } from '@/components/ui';
import {
  communityReportsCopy,
  submissionCategoryOptions,
  submissionLanguageOptions,
  submissionRegionOptions,
  submissionTypeOptions,
} from '@/data/demoCommunityReports';
import { redactIndicator, redactPii } from '@/lib/redaction';

export interface CommunityReportSubmissionProps {
  open: boolean;
  onClose: () => void;
}

interface DraftState {
  category: string;
  type: string;
  description: string;
  indicator: string;
  attachmentName: string;
  language: string;
  region: string;
  consent: boolean;
}

const emptyDraft: DraftState = {
  category: 'Phishing',
  type: 'SMS',
  description: '',
  indicator: '',
  attachmentName: '',
  language: 'English',
  region: 'National',
  consent: false,
};

/**
 * "Submit a Community Report" modal from the Stitch reference, implemented as an honest
 * frontend-only demonstration:
 *   - no network request is made and nothing is sent, stored, queued, or shared;
 *   - a live PII redaction preview masks phones, emails, links and long number runs before
 *     submission, and the confirmation state repeats that redacted preview;
 *   - the consent checkbox gates the Submit Report button;
 *   - the confirmation state states plainly that the draft was not transmitted.
 */
export function CommunityReportSubmission({ open, onClose }: CommunityReportSubmissionProps) {
  const { toast } = useToast();
  const copy = communityReportsCopy.submission;
  const [draft, setDraft] = useState<DraftState>(emptyDraft);
  const [descriptionError, setDescriptionError] = useState<string | undefined>(undefined);
  const [submitted, setSubmitted] = useState(false);
  const descriptionRef = useRef<HTMLTextAreaElement | null>(null);
  const attachmentRef = useRef<HTMLInputElement | null>(null);

  // Reset the local draft whenever the modal is reopened.
  useEffect(() => {
    if (open) {
      setDraft(emptyDraft);
      setDescriptionError(undefined);
      setSubmitted(false);
    }
  }, [open]);

  const redactedDescription = useMemo(
    () => redactPii(draft.description).trim(),
    [draft.description],
  );
  const redactedIndicator = useMemo(() => redactIndicator(draft.indicator), [draft.indicator]);

  function update<K extends keyof DraftState>(key: K, value: DraftState[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    if (key === 'description' && descriptionError) setDescriptionError(undefined);
  }

  function handleClear() {
    setDraft(emptyDraft);
    setDescriptionError(undefined);
    if (attachmentRef.current) attachmentRef.current.value = '';
    toast(copy.clearedToast);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitted) return;
    if (!draft.description.trim()) {
      setDescriptionError(copy.descriptionRequired);
      descriptionRef.current?.focus();
      return;
    }
    if (!draft.consent) return;
    setDescriptionError(undefined);
    setSubmitted(true);
    toast(copy.successToast);
  }

  return (
    <Modal open={open} onClose={onClose} title={copy.modalTitle} size="lg">
      {submitted ? (
        <div id="submit-success-state" className="flex flex-col gap-4">
          <div className="flex items-start gap-3 rounded border border-outline bg-surface-elevated p-gutter-md">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-on-surface" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <h3 className="font-label text-label-md font-semibold text-on-surface">
                {copy.successTitle}
              </h3>
              <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
                {copy.successBody}
              </p>
            </div>
          </div>

          <div className="rounded border border-outline p-gutter-md">
            <h4 className="font-label text-label-sm text-on-surface-variant">
              {copy.successPreviewTitle}
            </h4>
            <dl className="mt-3 grid grid-cols-1 gap-3 font-body text-body-sm sm:grid-cols-2">
              <div>
                <dt className="font-label text-label-sm text-on-surface-variant">
                  {copy.fields.category}
                </dt>
                <dd id="success-category" className="mt-0.5 text-on-surface">
                  {draft.category}
                </dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-on-surface-variant">
                  {copy.fields.type}
                </dt>
                <dd id="success-type" className="mt-0.5 text-on-surface">
                  {draft.type}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="font-label text-label-sm text-on-surface-variant">
                  {copy.publicDescriptionLabel}
                </dt>
                <dd
                  id="success-description"
                  className="mt-0.5 break-words font-body text-body-sm leading-relaxed text-on-surface [overflow-wrap:anywhere]"
                >
                  {redactedDescription}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="font-label text-label-sm text-on-surface-variant">
                  {copy.publicIndicatorLabel}
                </dt>
                <dd
                  id="success-indicator"
                  className="mt-0.5 break-words font-mono text-mono-sm text-on-surface [overflow-wrap:anywhere]"
                >
                  {redactedIndicator || copy.publicIndicatorEmpty}
                </dd>
              </div>
            </dl>
          </div>

          <div className="flex justify-end">
            <Button id="submit-done-btn" type="button" variant="primary" size="md" onClick={onClose}>
              {copy.doneLabel}
            </Button>
          </div>
        </div>
      ) : (
        <form id="submit-report-form" noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
          <p className="rounded border border-outline bg-surface-elevated px-gutter-md py-gutter-sm font-body text-body-sm leading-relaxed text-on-surface">
            {copy.localOnlyNote}
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              id="sub-category"
              label={copy.fields.category}
              inputSize="sm"
              options={submissionCategoryOptions}
              value={draft.category}
              onChange={(event) => update('category', event.target.value)}
            />
            <Select
              id="sub-type"
              label={copy.fields.type}
              inputSize="sm"
              options={submissionTypeOptions}
              value={draft.type}
              onChange={(event) => update('type', event.target.value)}
            />
          </div>

          <Textarea
            ref={descriptionRef}
            id="sub-description"
            label={copy.fields.description}
            rows={3}
            placeholder={copy.fields.descriptionPlaceholder}
            value={draft.description}
            error={descriptionError}
            aria-required="true"
            onChange={(event) => update('description', event.target.value)}
            className="!bg-surface-elevated focus:!bg-surface"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="sub-indicator" className="font-label text-label-sm text-on-surface">
                {copy.fields.indicator}
              </label>
              <input
                id="sub-indicator"
                type="text"
                placeholder={copy.fields.indicatorPlaceholder}
                value={draft.indicator}
                onChange={(event) => update('indicator', event.target.value)}
                autoComplete="off"
                spellCheck={false}
                className="h-9 w-full rounded border border-outline bg-surface-elevated px-3 font-mono text-mono-sm text-on-surface placeholder:text-on-surface-variant transition-colors duration-state-change focus:border-primary focus:bg-surface focus:outline-none focus:ring-1 focus:ring-primary max-sm:min-h-11"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="sub-attachment" className="font-label text-label-sm text-on-surface">
                {copy.fields.attachment}
              </label>
              <input
                ref={attachmentRef}
                id="sub-attachment"
                type="file"
                onChange={(event) => update('attachmentName', event.target.files?.[0]?.name ?? '')}
                className="w-full rounded border border-outline bg-surface-elevated font-body text-body-sm text-on-surface-variant file:mr-3 file:rounded file:border file:border-outline file:bg-surface file:px-3 file:py-1.5 file:font-label file:text-label-sm file:text-on-surface max-sm:min-h-11"
              />
              <span id="sub-attachment-hint" className="font-body text-body-sm text-on-surface-variant">
                {draft.attachmentName ? copy.attachmentSelectedPrefix + draft.attachmentName : copy.attachmentNote}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              id="sub-language"
              label={copy.fields.language}
              inputSize="sm"
              options={submissionLanguageOptions}
              value={draft.language}
              onChange={(event) => update('language', event.target.value)}
            />
            <Select
              id="sub-region"
              label={copy.fields.region}
              inputSize="sm"
              options={submissionRegionOptions}
              value={draft.region}
              onChange={(event) => update('region', event.target.value)}
            />
          </div>

          <label
            htmlFor="sub-anonymous"
            className="flex cursor-default items-center justify-between gap-3 rounded border border-outline bg-surface-elevated p-3"
          >
            <span className="flex min-w-0 flex-col">
              <span className="font-label text-label-sm font-medium text-on-surface">
                {copy.anonymousTitle}
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">
                {copy.anonymousBody}
              </span>
            </span>
            <input
              id="sub-anonymous"
              type="checkbox"
              checked
              readOnly
              disabled
              className="h-4 w-4 shrink-0 rounded border-outline text-primary"
            />
          </label>

          {/* Redaction preview */}
          <div
            id="redaction-preview"
            className="flex flex-col gap-3 rounded border border-outline bg-surface p-4"
          >
            <h3 className="font-label text-label-md font-semibold text-on-surface">
              {copy.publicTitle}
            </h3>
            <div className="grid grid-cols-1 gap-3 font-body text-body-sm">
              <div>
                <span className="font-label text-label-sm text-on-surface-variant">
                  {copy.publicDescriptionLabel}
                </span>
                <p
                  id="redaction-description-preview"
                  className="mt-1 break-words font-body text-body-sm leading-relaxed text-on-surface [overflow-wrap:anywhere]"
                >
                  {redactedDescription || copy.publicDescriptionEmpty}
                </p>
              </div>
              <div>
                <span className="font-label text-label-sm text-on-surface-variant">
                  {copy.publicIndicatorLabel}
                </span>
                <p
                  id="redaction-indicator-preview"
                  className="mt-1 break-words font-mono text-mono-sm text-on-surface [overflow-wrap:anywhere]"
                >
                  {redactedIndicator || copy.publicIndicatorEmpty}
                </p>
              </div>
            </div>
            <ul className="flex flex-col gap-1 font-body text-body-sm text-on-surface-variant">
              {copy.publicFields.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span
                    className="mt-2 h-1 w-1 shrink-0 rounded-full bg-on-surface"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Privacy and consent notice */}
          <div className="flex flex-col gap-2 rounded border border-outline bg-surface-elevated p-3.5">
            <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
              <strong className="font-medium text-on-surface">{copy.consentLead}</strong>
              {copy.consentBody}
              <strong className="font-medium text-on-surface">{copy.consentBodyStrong}</strong>
              {copy.consentBodyEnd}
            </p>
            <Checkbox
              id="sub-confirm-checkbox"
              align="start"
              checked={draft.consent}
              onChange={(event) => update('consent', event.target.checked)}
              label={
                <span className="font-body text-body-sm font-normal">{copy.consentCheckbox}</span>
              }
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-outline-subtle pt-2">
            <Button id="clear-form-btn" type="button" variant="secondary" size="md" onClick={handleClear}>
              {copy.clearLabel}
            </Button>
            <div className="flex flex-wrap items-center gap-2">
              <Button id="cancel-submit-btn" type="button" variant="secondary" size="md" onClick={onClose}>
                {copy.cancelLabel}
              </Button>
              <Button
                id="submit-report-btn"
                type="submit"
                variant="primary"
                size="md"
                disabled={!draft.consent}
                aria-describedby={!draft.consent ? 'submit-report-hint' : undefined}
              >
                {copy.submitLabel}
              </Button>
            </div>
          </div>
          {!draft.consent ? (
            <p id="submit-report-hint" className="text-right font-body text-body-sm text-on-surface-variant">
              {copy.submitDisabledHint}
            </p>
          ) : null}
        </form>
      )}
    </Modal>
  );
}

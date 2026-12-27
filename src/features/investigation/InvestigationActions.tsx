import { Search } from 'lucide-react';
import { Button } from '@/components/ui';
import { investigationCopy } from '@/data/demoInvestigation';

export interface InvestigationActionsProps {
  submitting: boolean;
  onClear: () => void;
  /** Message mode performs a real consented AI request; other modes remain demo previews. */
  isAiMessage?: boolean;
  /** Disables the analysis submit button while a translation request is in progress. */
  disabled?: boolean;
}

/**
 * Form footer note and actions. Submitting shows an honest loading state on a disabled button,
 * announces progress through a polite live region, and is wired by the page to either the
 * consented AI analysis request (message mode) or the simulated demo delay (other modes).
 */
export function InvestigationActions({
  submitting,
  onClear,
  isAiMessage = false,
  disabled = false,
}: InvestigationActionsProps) {
  const { actions } = investigationCopy;
  const disclaimer = isAiMessage ? actions.aiDisclaimer : actions.disclaimer;
  const submitLabel = isAiMessage ? actions.aiSubmitLabel : actions.submitLabel;
  const loadingLabel = isAiMessage ? actions.aiLoadingLabel : actions.loadingLabel;
  const loadingAnnouncement = isAiMessage
    ? actions.aiLoadingAnnouncement
    : actions.loadingAnnouncement;

  return (
    <div className="flex flex-col justify-between gap-gutter-md border-t border-outline-subtle pt-gutter-sm sm:flex-row sm:items-center">
      <p className="text-balance font-body text-body-sm text-on-surface-variant">
        {disclaimer}
      </p>

      <div className="flex shrink-0 flex-wrap items-center gap-gutter-sm sm:justify-end">
        <Button
          id="clear-form-btn"
          type="button"
          variant="secondary"
          size="lg"
          onClick={onClear}
          disabled={submitting}
          className="!text-label-lg !font-semibold max-lg:min-h-11"
        >
          {actions.clearLabel}
        </Button>
        <Button
          id="investigate-btn"
          type="submit"
          size="lg"
          loading={submitting}
          loadingText={loadingLabel}
          leftIcon={<Search className="h-4 w-4" aria-hidden="true" />}
          disabled={disabled}
          className="!text-label-lg !font-semibold disabled:!opacity-80 sm:!px-gutter-xl max-lg:min-h-11"
        >
          {submitLabel}
        </Button>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {submitting ? loadingAnnouncement : ''}
      </p>
    </div>
  );
}

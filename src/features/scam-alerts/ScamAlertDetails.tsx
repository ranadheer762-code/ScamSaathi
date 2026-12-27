import type { KeyboardEvent, RefObject } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  SearchCheck,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui';
import { cn } from '@/lib/cn';
import { scamAlertsCopy, type ScamAlertItem } from '@/data/demoScamAlerts';
import { AlertStatusBadge } from '@/features/scam-alerts/ScamAlertBadges';

export interface ScamAlertDetailsProps {
  alert: ScamAlertItem | null;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onClose: () => void;
  onToggleRead: () => void;
  onToggleSave: () => void;
  onDismiss: () => void;
}

const managementButtonClass =
  'inline-flex h-8 items-center justify-center whitespace-nowrap rounded border border-primary bg-surface px-2.5 font-label text-label-sm text-on-surface transition-colors duration-state-change hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary max-sm:min-h-11';

/**
 * Expandable alert detail panel from the approved Stitch reference (opened by View Details).
 *
 * It keeps the four evidence lanes separate — Observed Facts, Analytical Observations
 * (Synthetic), External Verified Intelligence (not queried), and Unverified Community Claims
 * (never confirmed) — and shows the approved final risk classification alongside the
 * alert-priority scale. Every management action is local to this preview only.
 */
export function ScamAlertDetails({
  alert,
  headingRef,
  onClose,
  onToggleRead,
  onToggleSave,
  onDismiss,
}: ScamAlertDetailsProps) {
  const copy = scamAlertsCopy.details;

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape' && alert) {
      event.preventDefault();
      event.stopPropagation();
      onClose();
    }
  }

  const lanes = alert
    ? [
        {
          key: 'observed',
          heading: copy.lanes.observedFacts,
          body: alert.observedFacts,
          icon: ShieldCheck,
          muted: false,
          dashed: false,
        },
        {
          key: 'analytical',
          heading: copy.lanes.analytical,
          body: alert.analyticalObservations,
          icon: SearchCheck,
          muted: true,
          dashed: false,
        },
        {
          key: 'external',
          heading: copy.lanes.external,
          body: alert.externalIntelligence,
          icon: ShieldCheck,
          muted: false,
          dashed: false,
        },
        {
          key: 'community',
          heading: copy.lanes.community,
          body: alert.communityClaims,
          icon: Users,
          muted: true,
          dashed: true,
        },
      ]
    : [];

  return (
    <section
      id="alert-detail-panel"
      hidden={!alert}
      aria-label={copy.ariaLabel}
      onKeyDown={handleKeyDown}
      className="flex flex-col gap-6 rounded-md border border-outline bg-surface p-6"
    >
      {alert ? (
        <>
          <div className="flex flex-col justify-between gap-4 border-b border-outline pb-5 sm:flex-row sm:items-start">
            <div className="flex min-w-0 flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  id="detail-alert-id"
                  className="rounded-sm border border-outline bg-surface-elevated px-2 py-0.5 font-mono text-mono-sm text-on-surface"
                >
                  {alert.id}
                </span>
                <span
                  id="detail-priority"
                  className="inline-flex items-center gap-1 rounded-sm border border-primary/30 bg-primary/10 px-2 py-0.5 font-label text-label-sm text-on-surface"
                >
                  {alert.priority} Priority
                </span>
                <span id="detail-status" className="inline-flex">
                  <AlertStatusBadge status={alert.status} />
                </span>
                <span
                  id="detail-risk"
                  data-risk-classification={alert.risk}
                  className="rounded-sm border border-outline bg-surface px-2 py-0.5 font-label text-label-sm text-on-surface"
                >
                  {copy.riskLabel}
                  {alert.risk}
                </span>
                <span className="rounded-sm border border-outline bg-primary-container px-2 py-0.5 font-label text-label-sm text-on-primary-container">
                  {scamAlertsCopy.demoChip}
                </span>
              </div>
              <h2
                ref={headingRef}
                id="detail-title"
                tabIndex={-1}
                className="rounded-sm font-title text-title-md font-semibold text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {alert.title}
              </h2>
              <p
                id="detail-meta"
                className="font-body text-body-sm tabular-nums text-on-surface-variant"
              >
                {alert.category} · Source: {alert.source} ({alert.sourceStatus}) · Published{' '}
                {alert.publishedLabel} · Updated {alert.updatedLabel} · Region: {alert.region}
              </p>
            </div>
            <Button
              id="close-detail-btn"
              type="button"
              variant="secondary"
              size="sm"
              aria-label={copy.closeAriaLabel}
              onClick={onClose}
              className="!h-8 !w-8 shrink-0 !px-0 max-sm:!h-11 max-sm:!w-11"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="flex flex-col gap-5 lg:col-span-2">
              <div className="flex flex-col gap-1.5">
                <h3 className="font-label text-label-md text-on-surface">{copy.descriptionHeading}</h3>
                <p
                  id="detail-description"
                  className="text-pretty font-body text-body-md text-on-surface-variant"
                >
                  {alert.fullDescription}
                </p>
              </div>

              {/* Four separate evidence lanes */}
              <div
                id="detail-evidence-lanes"
                className="grid grid-cols-1 gap-3 md:grid-cols-2"
              >
                {lanes.map((lane) => {
                  const Icon = lane.icon;
                  return (
                    <div
                      key={lane.key}
                      data-lane={lane.key}
                      className={cn(
                        'flex flex-col gap-1.5 rounded border p-3.5',
                        lane.muted ? 'bg-surface-elevated' : 'bg-surface',
                        lane.dashed ? 'border-dashed border-outline' : 'border-outline',
                      )}
                    >
                      <span
                        className={cn(
                          'flex items-center gap-1.5 font-label text-label-sm',
                          lane.dashed ? 'text-on-surface-variant' : 'text-on-surface',
                        )}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{lane.heading}</span>
                      </span>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {lane.body}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-outline-subtle pt-2 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <h3 className="font-label text-label-md text-on-surface">
                    {copy.evidenceHeading}
                  </h3>
                  <ul
                    id="detail-evidence"
                    className="flex list-disc flex-col gap-1.5 pl-4 font-body text-body-sm text-on-surface-variant"
                  >
                    {alert.evidence.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="flex min-w-0 flex-col gap-2">
                  <h3 className="font-label text-label-md text-on-surface">
                    {copy.indicatorsHeading}
                  </h3>
                  <div id="detail-indicators" className="flex flex-col gap-1.5">
                    {alert.indicators.map((indicator) => (
                      <code
                        key={indicator}
                        className="w-fit max-w-full break-words rounded-sm border border-outline bg-surface-elevated px-2 py-1 font-mono text-mono-sm text-on-surface [overflow-wrap:anywhere]"
                      >
                        {indicator}
                      </code>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right column: protective actions, related links, management */}
            <div className="flex flex-col gap-4 border-t border-outline pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
              <div className="flex flex-col gap-2">
                <h3 className="font-label text-label-md text-on-surface">
                  {copy.actionsHeading}
                </h3>
                <ul
                  id="detail-actions-list"
                  className="flex flex-col gap-2 font-body text-body-sm text-on-surface-variant"
                >
                  {alert.protectiveActions.map((action) => (
                    <li key={action} className="flex items-start gap-2">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-on-surface"
                        aria-hidden="true"
                      />
                      <span>{action}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-2 border-t border-outline-subtle pt-3">
                <h3 className="font-label text-label-md text-on-surface">{copy.relatedHeading}</h3>
                <div id="detail-related-links" className="flex flex-col gap-2">
                  {alert.relatedLinks.length === 0 ? (
                    <span className="font-body text-body-sm text-on-surface-variant">
                      {copy.noLinkedItems}
                    </span>
                  ) : (
                    alert.relatedLinks.map((link) => (
                      <Link
                        key={link.href}
                        to={link.href}
                        className="inline-flex items-center justify-between gap-2 rounded border border-outline bg-surface-elevated px-3 py-2 font-label text-label-sm text-on-surface transition-colors duration-state-change hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary max-sm:min-h-11"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 shrink-0 text-on-surface-variant"
                          aria-hidden="true"
                        />
                      </Link>
                    ))
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-2 border-t border-outline-subtle pt-3">
                <h3 className="font-label text-label-md text-on-surface">
                  {copy.managementHeading}
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    id="detail-toggle-read-btn"
                    type="button"
                    onClick={onToggleRead}
                    className={managementButtonClass}
                  >
                    {alert.unread ? copy.markReadLabel : copy.markUnreadLabel}
                  </button>
                  <button
                    id="detail-save-btn"
                    type="button"
                    aria-pressed={alert.saved}
                    onClick={onToggleSave}
                    className={managementButtonClass}
                  >
                    {alert.saved ? copy.savedLabel : copy.saveLabel}
                  </button>
                  {alert.relatedInvestigation ? (
                    <Link
                      id="detail-related-case-link"
                      to={`/investigations/${alert.relatedInvestigation.id}`}
                      aria-label={`${copy.relatedCaseAriaPrefix}${alert.relatedInvestigation.id}`}
                      title={alert.relatedInvestigation.note}
                      className={managementButtonClass}
                    >
                      {copy.relatedCaseLabel}
                    </Link>
                  ) : null}
                  <button
                    id="detail-dismiss-btn"
                    type="button"
                    onClick={onDismiss}
                    className={cn(managementButtonClass, '!text-on-surface-variant')}
                  >
                    {copy.dismissLabel}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </section>
  );
}

import { ShieldAlert } from 'lucide-react';
import { Badge, type BadgeVariant } from '@/components/ui';
import type { RiskClassification } from '@/data/demoOverview';
import { resultsCopy, type DemoResultProfile } from '@/data/demoResults';

export interface RiskAssessmentProps {
  profile: DemoResultProfile;
}

const riskBadgeVariants: Record<RiskClassification, BadgeVariant> = {
  'High Risk': 'high-risk',
  Suspicious: 'suspicious',
  Inconclusive: 'inconclusive',
  'Low Evidence of Risk': 'low-evidence',
};

/**
 * Risk assessment summary card from Stitch. The badge uses only the approved risk
 * classifications, and the card labels the classification as synthetic demonstration content.
 */
export function RiskAssessment({ profile }: RiskAssessmentProps) {
  const { risk, timestamps } = resultsCopy;

  return (
    <section
      aria-label={risk.ariaLabel}
      className="theme-inverse flex flex-col gap-4 rounded-md border border-outline bg-surface p-6"
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span id="risk-badge" className="inline-flex">
            <Badge
              variant={riskBadgeVariants[profile.risk]}
              size="lg"
              icon={ShieldAlert}
              className="font-semibold"
            >
              {profile.risk}
            </Badge>
          </span>
          <span
            id="evidence-strength"
            className="inline-flex items-center gap-1.5 rounded-sm border border-outline bg-surface-elevated px-3 py-1 font-label text-label-sm text-on-surface"
          >
            {risk.evidencePrefix}
            {profile.evidenceStrength}
          </span>
        </div>
        <span
          id="risk-timestamp"
          className="font-body text-body-sm tabular-nums text-on-surface-variant"
        >
          {risk.timePrefix}
          {timestamps.assessed}
        </span>
      </div>

      <p
        id="risk-explanation"
        className="max-w-4xl font-body text-body-md leading-relaxed text-on-surface"
      >
        {profile.explanation}
      </p>

      {profile.risk === 'Low Evidence of Risk' ? (
        <p className="font-body text-body-md font-semibold text-on-surface">
          This does not mean it is safe. Verify through an official channel before you act.
        </p>
      ) : null}

      <p className="border-t border-outline-subtle pt-3.5 font-body text-body-sm leading-relaxed text-on-surface-variant">
        {risk.footer}
      </p>
    </section>
  );
}

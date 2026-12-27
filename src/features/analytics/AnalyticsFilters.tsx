/**
 * Analytics filter toolbar: investigation type, risk classification, scam category, and
 * investigation status, plus a reset control. Follows the Stitch reference layout.
 */

import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui';
import { Select } from '@/components/ui';
import {
  INVESTIGATION_TYPES,
  SCAM_CATEGORIES,
  INVESTIGATION_STATUSES,
  RISK_CLASSIFICATIONS,
} from '@/data/demoAnalytics';
import type { AnalyticsFilters } from '@/lib/analyticsCalculations';

export interface AnalyticsFiltersProps {
  type: AnalyticsFilters['type'];
  category: AnalyticsFilters['category'];
  risk: AnalyticsFilters['risk'];
  status: AnalyticsFilters['status'];
  onChange: (patch: Partial<AnalyticsFilters>) => void;
  onReset: () => void;
}

export function AnalyticsFilters({
  type,
  category,
  risk,
  status,
  onChange,
  onReset,
}: AnalyticsFiltersProps) {
  return (
    <section aria-label="Analytics filters" className="flex flex-col gap-3">
      <div className="border border-outline rounded-md p-4 bg-surface-elevated flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 flex-1">
          <Select
            id="filter-inv-type"
            label="Investigation type"
            options={[{ label: 'All types', value: 'all' }, ...INVESTIGATION_TYPES.map((t) => ({ label: t, value: t }))]}
            value={type}
            onChange={(event) => onChange({ type: event.target.value as AnalyticsFilters['type'] })}
            inputSize="sm"
          />
          <Select
            id="filter-risk-class"
            label="Risk classification"
            options={[{ label: 'All risk levels', value: 'all' }, ...RISK_CLASSIFICATIONS.map((r) => ({ label: r, value: r }))]}
            value={risk}
            onChange={(event) => onChange({ risk: event.target.value as AnalyticsFilters['risk'] })}
            inputSize="sm"
          />
          <Select
            id="filter-scam-cat"
            label="Scam category"
            options={[{ label: 'All categories', value: 'all' }, ...SCAM_CATEGORIES.map((c) => ({ label: c, value: c }))]}
            value={category}
            onChange={(event) => onChange({ category: event.target.value as AnalyticsFilters['category'] })}
            inputSize="sm"
          />
          <Select
            id="filter-inv-status"
            label="Investigation status"
            options={[{ label: 'All statuses', value: 'all' }, ...INVESTIGATION_STATUSES.map((s) => ({ label: s, value: s }))]}
            value={status}
            onChange={(event) => onChange({ status: event.target.value as AnalyticsFilters['status'] })}
            inputSize="sm"
          />
        </div>

        <div className="flex items-end gap-1.5 shrink-0">
          <Button variant="outline" size="sm" onClick={onReset} className="whitespace-nowrap">
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset filters
          </Button>
        </div>
      </div>

      {/* Data freshness & source provenance (mirrors Stitch reference copy) */}
      <p className="font-body text-body-sm text-on-surface-variant flex items-center gap-2 px-1">
        <span className="font-mono text-mono-sm text-on-surface">Data source:</span>{' '}
        Workspace demonstration records. Community submissions and analytical risk
        classifications are separated from verified threat intelligence.
      </p>
    </section>
  );
}

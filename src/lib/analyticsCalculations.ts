/**
 * Pure aggregation functions for the Analytics screen.
 *
 * Every function derives its result from the synthetic records in @/data/demoAnalytics so
 * totals and percentages stay mathematically consistent across all charts and metric cards.
 * No function reads from a backend, makes network requests, or invents data.
 */

import {
  type AnalyticsRecord,
  type DateRangePreset,
  type InvestigationStatus,
  type InvestigationType,
  type RiskClassification,
  type ScamCategory,
} from '@/data/demoAnalytics';

/** Filterable state shared between the filter toolbar and the page. */
export interface AnalyticsFilters {
  dateRange: DateRangePreset;
  type: InvestigationType | 'all';
  category: ScamCategory | 'all';
  risk: RiskClassification | 'all';
  status: InvestigationStatus | 'all';
}

export const DEFAULT_FILTERS: AnalyticsFilters = {
  dateRange: '30d',
  type: 'all',
  category: 'all',
  risk: 'all',
  status: 'all',
};

/** One entry in a named distribution (category, risk, status, type). */
export interface DistributionEntry {
  label: string;
  value: number;
  percent: number;
}

/** One point in a time series. */
export interface TimeSeriesPoint {
  date: string;
  total: number;
  completed: number;
  failed: number;
}

/** Aggregated key metrics for the overview cards. */
export interface KeyMetrics {
  totalInvestigations: number;
  highRiskAssessments: number;
  communityReports: number;
  threatIndicatorsReviewed: number;
}

/**
 * Normalise a date string to a date at midnight (local) for inclusive range comparisons.
 */
function toDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Return the inclusive start date for a date-range preset, anchored to the latest record date
 * so the window is deterministic regardless of when the preview is opened.
 */
function rangeStart(dateRange: DateRangePreset, records: AnalyticsRecord[]): Date {
  const latest = records.reduce<Date | null>((max, record) => {
    const d = toDate(record.date);
    return max === null || d > max ? d : max;
  }, null);
  if (!latest) return new Date();

  const start = new Date(latest);
  switch (dateRange) {
    case '7d':
      start.setDate(latest.getDate() - 6);
      break;
    case '30d':
      start.setDate(latest.getDate() - 29);
      break;
    case '90d':
      start.setDate(latest.getDate() - 89);
      break;
    case 'all':
      return new Date(0);
  }
  return start;
}

function inRange(record: AnalyticsRecord, start: Date): boolean {
  return toDate(record.date) >= start;
}

/** Apply all active filters to the record set. */
export function filterRecords(
  records: AnalyticsRecord[],
  filters: AnalyticsFilters,
): AnalyticsRecord[] {
  const start = rangeStart(filters.dateRange, records);
  return records.filter((record) => {
    if (!inRange(record, start)) return false;
    if (filters.type !== 'all' && record.type !== filters.type) return false;
    if (filters.category !== 'all' && record.category !== filters.category) return false;
    if (filters.risk !== 'all' && record.risk !== filters.risk) return false;
    if (filters.status !== 'all' && record.status !== filters.status) return false;
    return true;
  });
}

/** Round to one decimal place without introducing floating-point noise. */
function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Compute a named distribution from the filtered records. `keyOf` selects the field to bucket.
 * Percentages use the filtered total as the denominator and are rounded to one decimal.
 */
function distribution(
  records: AnalyticsRecord[],
  keyOf: (record: AnalyticsRecord) => string,
  labelOf: (key: string) => string,
): DistributionEntry[] {
  const counts = new Map<string, number>();
  for (const record of records) {
    const key = keyOf(record);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const total = records.length;
  return Array.from(counts.entries()).map(([key, value]) => ({
    label: labelOf(key),
    value,
    percent: total === 0 ? 0 : round1((value / total) * 100),
  }));
}

/** Risk classification distribution (approved vocabulary only). */
export function computeRiskDistribution(records: AnalyticsRecord[]): DistributionEntry[] {
  return distribution(
    records,
    (r) => r.risk,
    (key) => key as RiskClassification,
  );
}

/** Scam category distribution. */
export function computeCategoryDistribution(records: AnalyticsRecord[]): DistributionEntry[] {
  return distribution(
    records,
    (r) => r.category,
    (key) => key as ScamCategory,
  );
}

/** Investigation type distribution. */
export function computeTypeDistribution(records: AnalyticsRecord[]): DistributionEntry[] {
  return distribution(
    records,
    (r) => r.type,
    (key) => key as InvestigationType,
  );
}

/** Investigation status distribution. */
export function computeStatusDistribution(records: AnalyticsRecord[]): DistributionEntry[] {
  return distribution(
    records,
    (r) => r.status,
    (key) => key as InvestigationStatus,
  );
}

/**
 * Daily time series of investigation activity over the filtered window. Days with no activity
 * are included with zero values so the line chart is continuous.
 */
export function computeTimeSeries(records: AnalyticsRecord[]): TimeSeriesPoint[] {
  // `records` arrive already filtered by the page, so plot exactly their span.
  const filtered = records;
  if (filtered.length === 0) return [];
  const start = filtered.map((r) => toDate(r.date)).reduce((min, d) => (d < min ? d : min));
  const latest = filtered.reduce<Date | null>((max, record) => {
    const d = toDate(record.date);
    return max === null || d > max ? d : max;
  }, null);
  if (!latest) return [];

  const days: TimeSeriesPoint[] = [];
  const cursor = new Date(start);
  while (cursor <= latest) {
    // Local calendar date: toISOString() would shift the day east of UTC (e.g. IST).
    const dateKey = [cursor.getFullYear(), cursor.getMonth() + 1, cursor.getDate()]
      .map((part) => String(part).padStart(2, '0'))
      .join('-');
    const dayRecords = filtered.filter((r) => r.date === dateKey);
    days.push({
      date: dateKey,
      total: dayRecords.length,
      completed: dayRecords.filter((r) => r.status === 'Completed').length,
      failed: dayRecords.filter((r) => r.status === 'Failed').length,
    });
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

/** Key metrics shown in the overview cards. */
export function computeKeyMetrics(records: AnalyticsRecord[]): KeyMetrics {
  const total = records.length;
  const highRisk = records.filter((r) => r.risk === 'High Risk').length;
  const communityReports = records.filter((r) => r.lane === 'unverified-community-claim').length;
  const threatIndicators = records.filter(
    (r) => r.type === 'URL' || r.type === 'Payment / QR',
  ).length;
  return {
    totalInvestigations: total,
    highRiskAssessments: highRisk,
    communityReports,
    threatIndicatorsReviewed: threatIndicators,
  };
}

/** Return true when the filtered record set is empty. */
export function isEmpty(records: AnalyticsRecord[]): boolean {
  return records.length === 0;
}

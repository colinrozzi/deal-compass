import type { CapitalProvider } from '@/generated/prisma';

export type ProviderArrayKeys =
  | 'financingTypes'
  | 'institutionTypes'
  | 'sectors'
  | 'scenarios'
  | 'instruments';

export type ParsedCapitalProvider = Omit<
  CapitalProvider,
  ProviderArrayKeys
> & {
  financingTypes: string[];
  institutionTypes: string[];
  sectors: string[];
  scenarios: string[];
  instruments: string[];
};

export type DealSearchInput = {
  checkSize?: number;
  ebitda?: number;
  revenue?: number;
  financingTypes: string[];
  institutionTypes: string[];
  sectors: string[];
  scenarios: string[];
};

export type ScoredMatch = {
  score: number;
  reasons: string[];
  provider: ParsedCapitalProvider;
};

export type RankedMatches = {
  topMatch: ScoredMatch | null;
  closeMatches: ScoredMatch[];
  otherMatches: ScoredMatch[];
};

const RANGE_WEIGHT = 30;
const EBITDA_WEIGHT = 20;
const REVENUE_WEIGHT = 10;
const FINANCING_WEIGHT = 20;
const INSTITUTION_WEIGHT = 10;
const SECTOR_WEIGHT = 5;
const SCENARIO_WEIGHT = 5;

const SAFE_JSON_REGEX = /^\s*\[.*\]\s*$/; // quick validation that helps avoid parsing plain strings

function parseStoredArray(value: string | null | undefined): string[] {
  if (!value) return [];

  const trimmed = value.trim();
  if (SAFE_JSON_REGEX.test(trimmed)) {
    try {
      const parsed = JSON.parse(trimmed);
      return Array.isArray(parsed) ? parsed.filter(Boolean).map(String) : [];
    } catch {
      return fallbackParse(value);
    }
  }

  return fallbackParse(value);
}

function fallbackParse(value: string): string[] {
  return value
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function scoreRange({
  value,
  min,
  max,
  weight,
  label,
}: {
  value?: number;
  min?: number | null;
  max?: number | null;
  weight: number;
  label: string;
}): { score: number; reason?: string } {
  if (!value) return { score: 0 };

  if (min != null && value < min) {
    const distance = min - value;
    const tolerance = Math.max(min, 1);
    const proximity = Math.max(0, 1 - distance / tolerance);
    if (proximity <= 0) return { score: 0 };
    return {
      score: weight * 0.3 * proximity,
      reason: `${label} is slightly below minimum target`,
    };
  }

  if (max != null && value > max) {
    const distance = value - max;
    const tolerance = Math.max(max, 1);
    const proximity = Math.max(0, 1 - distance / tolerance);
    if (proximity <= 0) return { score: 0 };
    return {
      score: weight * 0.4 * proximity,
      reason: `${label} is slightly above maximum target`,
    };
  }

  return { score: weight, reason: `${label} fits provider preference` };
}

function overlapScore({
  selected,
  providerValues,
  weight,
  label,
}: {
  selected: string[];
  providerValues: string[];
  weight: number;
  label: string;
}): { score: number; reason?: string } {
  if (selected.length === 0) return { score: 0 };

  const matches = selected.filter((item) => providerValues.includes(item));
  if (matches.length === 0) return { score: 0 };

  const matchRatio = matches.length / selected.length;
  const score = weight * matchRatio;
  const reason = `${label} overlap on ${matches.join(', ')}`;

  return { score, reason };
}

export function normalizeCapitalProvider(
  record: CapitalProvider,
): ParsedCapitalProvider {
  return {
    ...record,
    financingTypes: parseStoredArray(record.financingTypes),
    institutionTypes: parseStoredArray(record.institutionTypes),
    sectors: parseStoredArray(record.sectors),
    scenarios: parseStoredArray(record.scenarios),
    instruments: parseStoredArray(record.instruments),
  };
}

export function scoreProvider(
  provider: ParsedCapitalProvider,
  criteria: DealSearchInput,
): { score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];

  const rangeResult = scoreRange({
    value: criteria.checkSize,
    min: provider.checkSizeMin ?? undefined,
    max: provider.checkSizeMax ?? undefined,
    weight: RANGE_WEIGHT,
    label: 'Check size',
  });
  score += rangeResult.score;
  if (rangeResult.reason) reasons.push(rangeResult.reason);

  const ebitdaResult = scoreRange({
    value: criteria.ebitda,
    min: provider.ebitdaMin ?? undefined,
    max: provider.ebitdaMax ?? undefined,
    weight: EBITDA_WEIGHT,
    label: 'EBITDA',
  });
  score += ebitdaResult.score;
  if (ebitdaResult.reason) reasons.push(ebitdaResult.reason);

  const revenueResult = scoreRange({
    value: criteria.revenue,
    min: provider.revenueMin ?? undefined,
    max: provider.revenueMax ?? undefined,
    weight: REVENUE_WEIGHT,
    label: 'Revenue',
  });
  score += revenueResult.score;
  if (revenueResult.reason) reasons.push(revenueResult.reason);

  const financingResult = overlapScore({
    selected: criteria.financingTypes,
    providerValues: provider.financingTypes,
    weight: FINANCING_WEIGHT,
    label: 'Financing type',
  });
  score += financingResult.score;
  if (financingResult.reason) reasons.push(financingResult.reason);

  const institutionResult = overlapScore({
    selected: criteria.institutionTypes,
    providerValues: provider.institutionTypes,
    weight: INSTITUTION_WEIGHT,
    label: 'Institution type',
  });
  score += institutionResult.score;
  if (institutionResult.reason) reasons.push(institutionResult.reason);

  const sectorResult = overlapScore({
    selected: criteria.sectors,
    providerValues: provider.sectors,
    weight: SECTOR_WEIGHT,
    label: 'Sector',
  });
  score += sectorResult.score;
  if (sectorResult.reason) reasons.push(sectorResult.reason);

  const scenarioResult = overlapScore({
    selected: criteria.scenarios,
    providerValues: provider.scenarios,
    weight: SCENARIO_WEIGHT,
    label: 'Scenario',
  });
  score += scenarioResult.score;
  if (scenarioResult.reason) reasons.push(scenarioResult.reason);

  const normalizedScore = Math.min(Math.round(score), 100);

  return {
    score: normalizedScore,
    reasons,
  };
}

export function rankProviders(
  providers: CapitalProvider[],
  criteria: DealSearchInput,
): RankedMatches {
  const scored = providers
    .map((provider) => {
      const normalized = normalizeCapitalProvider(provider);
      const { score, reasons } = scoreProvider(normalized, criteria);
      return { provider: normalized, score, reasons } satisfies ScoredMatch;
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  return {
    topMatch: scored[0] ?? null,
    closeMatches: scored.slice(1, 6),
    otherMatches: scored.slice(6),
  };
}

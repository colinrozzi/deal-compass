'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

type ProviderResponse = {
  id: number;
  name: string;
  website: string | null;
  location: string | null;
  description: string | null;
  checkSizeMin: number | null;
  checkSizeMax: number | null;
  ebitdaMin: number | null;
  ebitdaMax: number | null;
  revenueMin: number | null;
  revenueMax: number | null;
  financingTypes: string[];
  institutionTypes: string[];
  sectors: string[];
  scenarios: string[];
  instruments: string[];
  createdAt: string;
  updatedAt: string;
};

type MatchResponse = {
  score: number;
  reasons: string[];
  provider: ProviderResponse;
};

type SearchResponse = {
  topMatch: MatchResponse | null;
  closeMatches: MatchResponse[];
  otherMatches: MatchResponse[];
};

type SearchFormState = {
  checkSize: string;
  ebitda: string;
  revenue: string;
  financingTypes: string[];
  institutionTypes: string[];
  sectors: string[];
  scenarios: string[];
};

const financingTypeOptions = [
  'Debt',
  'Equity',
  'Hybrid',
  'Credit Facility',
  'Mezzanine',
  'Convertible',
  'Unitranche',
  'Majority Equity',
  'Minority Equity',
  'Asset-backed',
];

const institutionTypeOptions = ['Bank', 'Sponsor', 'Direct Lender'];

const scenarioOptions = [
  'Acquisition Finance',
  'Restructuring',
  'Distressed',
  'LBO',
  'Buyout',
  'Growth Equity',
  'Recapitalization',
  'Refinancing',
  'Working Capital',
  'Carve-out',
];

const sectorOptions = [
  'Healthcare',
  'Technology',
  'Software',
  'Industrial',
  'Business Services',
  'Financial Services',
  'Manufacturing',
  'Energy Services',
  'Consumer',
  'Logistics',
];

function formatRange(min: number | null, max: number | null, prefix = '$', suffix = 'M') {
  if (min == null && max == null) return 'Not specified';
  if (min != null && max != null) return `${prefix}${min.toLocaleString()}${suffix} - ${prefix}${max.toLocaleString()}${suffix}`;
  if (min != null) return `From ${prefix}${min.toLocaleString()}${suffix}`;
  return `Up to ${prefix}${max?.toLocaleString()}${suffix}`;
}

function formatList(values: string[]) {
  return values.length ? values.join(', ') : 'Not specified';
}

function buildCsv(rows: ProviderResponse[]) {
  const header = [
    'Name',
    'Location',
    'Website',
    'Check Size',
    'EBITDA',
    'Revenue',
    'Financing Types',
    'Institution Types',
    'Sectors',
    'Scenarios',
    'Instruments',
  ];

  const lines = rows.map((provider) => {
    const checkSize = formatRange(provider.checkSizeMin, provider.checkSizeMax);
    const ebitda = formatRange(provider.ebitdaMin, provider.ebitdaMax, '$', 'M');
    const revenue = formatRange(provider.revenueMin, provider.revenueMax, '$', 'M');

    const cells = [
      provider.name,
      provider.location ?? '',
      provider.website ?? '',
      checkSize,
      ebitda,
      revenue,
      provider.financingTypes.join('; '),
      provider.institutionTypes.join('; '),
      provider.sectors.join('; '),
      provider.scenarios.join('; '),
      provider.instruments.join('; '),
    ];

    return cells
      .map((cell) => {
        if (cell.includes(',') || cell.includes(';')) {
          return `"${cell}"`;
        }
        return cell;
      })
      .join(',');
  });

  return [header.join(','), ...lines].join('\n');
}

export default function SearchPage() {
  const [formState, setFormState] = useState<SearchFormState>({
    checkSize: '',
    ebitda: '',
    revenue: '',
    financingTypes: [],
    institutionTypes: [],
    sectors: [],
    scenarios: [],
  });
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [selectedProviders, setSelectedProviders] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectableMatches = useMemo(() => {
    if (!results) return [] as MatchResponse[];
    const matches: MatchResponse[] = [];
    if (results.topMatch) matches.push(results.topMatch);
    matches.push(...results.closeMatches);
    return matches;
  }, [results]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formState),
      });

      if (!response.ok) {
        throw new Error('Failed to run search');
      }

      const data: SearchResponse = await response.json();
      setResults(data);
      setSelectedProviders([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleSelection = (providerId: number) => {
    setSelectedProviders((current) =>
      current.includes(providerId)
        ? current.filter((id) => id !== providerId)
        : [...current, providerId],
    );
  };

  const handleExportSelected = () => {
    if (!results) return;
    const allVisible = selectableMatches.map((match) => match.provider);
    const rows = allVisible.filter((provider) =>
      selectedProviders.includes(provider.id),
    );

    if (rows.length === 0) return;

    const csv = buildCsv(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'deal-compass-export.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const updateMultiSelect = (field: keyof SearchFormState, value: string) => {
    setFormState((prev) => {
      const current = prev[field];
      if (!Array.isArray(current)) return prev;
      const next = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];
      return { ...prev, [field]: next };
    });
  };

  const updateNumberField = (field: keyof SearchFormState, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const renderMatchCard = (match: MatchResponse, index: number) => {
    const { provider, score, reasons } = match;
    const isSelected = selectedProviders.includes(provider.id);

    return (
      <div
        key={provider.id}
        className="group flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur transition hover:border-cyan-400/60 hover:bg-white/10"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-white/40">
              {index === 0 ? 'Top Match' : 'Close Match'}
            </p>
            <h3 className="mt-2 text-2xl font-semibold text-white">
              {provider.name}
            </h3>
            <p className="mt-1 text-sm text-white/60">
              {provider.location ?? 'Location on request'}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-white/50">Match score</p>
            <p className="text-3xl font-semibold text-cyan-300">{score}</p>
          </div>
        </div>

        <p className="text-sm text-white/70">{provider.description}</p>

        <dl className="grid gap-3 text-sm text-white/60 sm:grid-cols-2">
          <div>
            <dt className="text-white/40">Check size</dt>
            <dd>{formatRange(provider.checkSizeMin, provider.checkSizeMax)}</dd>
          </div>
          <div>
            <dt className="text-white/40">EBITDA</dt>
            <dd>{formatRange(provider.ebitdaMin, provider.ebitdaMax)}</dd>
          </div>
          <div>
            <dt className="text-white/40">Revenue</dt>
            <dd>{formatRange(provider.revenueMin, provider.revenueMax)}</dd>
          </div>
          <div>
            <dt className="text-white/40">Instruments</dt>
            <dd>{formatList(provider.instruments)}</dd>
          </div>
          <div>
            <dt className="text-white/40">Financing focus</dt>
            <dd>{formatList(provider.financingTypes)}</dd>
          </div>
          <div>
            <dt className="text-white/40">Scenarios</dt>
            <dd>{formatList(provider.scenarios)}</dd>
          </div>
        </dl>

        {reasons.length > 0 && (
          <div className="rounded-2xl border border-white/10 bg-[#080b16] p-4 text-xs text-white/60">
            <p className="text-white/50">Why this ranked high</p>
            <ul className="mt-2 space-y-1">
              {reasons.map((reason) => (
                <li key={reason}>• {reason}</li>
              ))}
            </ul>
          </div>
        )}

        <label className="flex items-center gap-3 text-sm text-white/70">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-white/30 bg-transparent"
            checked={isSelected}
            onChange={() => toggleSelection(provider.id)}
          />
          Add to export list
        </label>

        <div className="flex gap-3 text-sm text-cyan-300">
          {provider.website && (
            <a
              href={provider.website}
              target="_blank"
              rel="noopener noreferrer"
              className="border-b border-transparent transition hover:border-cyan-300"
            >
              Visit website
            </a>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#05070f] text-white">
      <div className="relative mx-auto flex max-w-6xl flex-col gap-12 px-6 pb-24 pt-16 lg:px-12">
        <div className="absolute inset-x-0 top-0 -z-10 mx-auto h-[560px] w-[520px] rounded-full bg-gradient-to-br from-cyan-500/30 via-blue-500/20 to-purple-600/10 blur-3xl" />
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.4em] text-white/40">
              Deal Matching Workbench
            </p>
            <h1 className="mt-4 text-4xl font-semibold sm:text-5xl">
              Plug in your mandate and surface the right capital quickly
            </h1>
            <p className="mt-4 max-w-2xl text-base text-white/70">
              Provide headline deal metrics and see who lines up. Export shortlist-ready CSVs or capture the top matches to share internally.
            </p>
          </div>
          <div className="text-sm text-white/60">
            <Link href="/" className="border-b border-transparent transition hover:border-white">
              ← Back to overview
            </Link>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid gap-8 rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur"
        >
          <div className="grid gap-6 md:grid-cols-3">
            <label className="flex flex-col gap-2 text-sm text-white/70">
              Check size (single value, in millions)
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                min={0}
                value={formState.checkSize}
                onChange={(event) =>
                  updateNumberField('checkSize', event.target.value)
                }
                className="rounded-lg border border-white/10 bg-[#05070f] px-4 py-2 text-white focus:border-cyan-400 focus:outline-none"
                placeholder="25"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm text-white/70">
              EBITDA (in millions)
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                min={0}
                value={formState.ebitda}
                onChange={(event) => updateNumberField('ebitda', event.target.value)}
                className="rounded-lg border border-white/10 bg-[#05070f] px-4 py-2 text-white focus:border-cyan-400 focus:outline-none"
                placeholder="6"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm text-white/70">
              Revenue (in millions)
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                min={0}
                value={formState.revenue}
                onChange={(event) => updateNumberField('revenue', event.target.value)}
                className="rounded-lg border border-white/10 bg-[#05070f] px-4 py-2 text-white focus:border-cyan-400 focus:outline-none"
                placeholder="80"
              />
            </label>
          </div>

          <fieldset className="grid gap-4">
            <legend className="text-sm uppercase tracking-[0.3em] text-white/40">
              Financing type
            </legend>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {financingTypeOptions.map((option) => (
                <label
                  key={option}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#070b16] px-4 py-3 text-sm text-white/70 transition hover:border-cyan-400/50"
                >
                  <input
                    type="checkbox"
                    checked={formState.financingTypes.includes(option)}
                    onChange={() => updateMultiSelect('financingTypes', option)}
                    className="h-4 w-4 rounded border-white/30 bg-transparent"
                  />
                  {option}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-8 md:grid-cols-3">
            <fieldset className="space-y-3">
              <legend className="text-sm uppercase tracking-[0.3em] text-white/40">
                Institution type
              </legend>
              {institutionTypeOptions.map((option) => (
                <label key={option} className="flex items-center gap-3 text-sm text-white/70">
                  <input
                    type="checkbox"
                    checked={formState.institutionTypes.includes(option)}
                    onChange={() => updateMultiSelect('institutionTypes', option)}
                    className="h-4 w-4 rounded border-white/30 bg-transparent"
                  />
                  {option}
                </label>
              ))}
            </fieldset>
            <fieldset className="space-y-3">
              <legend className="text-sm uppercase tracking-[0.3em] text-white/40">
                Sector focus
              </legend>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {sectorOptions.map((option) => (
                  <label key={option} className="flex items-center gap-3 text-sm text-white/70">
                    <input
                      type="checkbox"
                      checked={formState.sectors.includes(option)}
                      onChange={() => updateMultiSelect('sectors', option)}
                      className="h-4 w-4 rounded border-white/30 bg-transparent"
                    />
                    {option}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="space-y-3">
              <legend className="text-sm uppercase tracking-[0.3em] text-white/40">
                Scenario
              </legend>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {scenarioOptions.map((option) => (
                  <label key={option} className="flex items-center gap-3 text-sm text-white/70">
                    <input
                      type="checkbox"
                      checked={formState.scenarios.includes(option)}
                      onChange={() => updateMultiSelect('scenarios', option)}
                      className="h-4 w-4 rounded border-white/30 bg-transparent"
                    />
                    {option}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-full bg-cyan-500 px-10 py-3 text-base font-semibold text-[#05070f] transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? 'Searching…' : 'Run matching algorithm'}
            </button>
            <p className="text-xs uppercase tracking-[0.3em] text-white/40">
              Results refresh instantly · Export for Excel in one click
            </p>
          </div>
        </form>

        {results && (
          <section className="space-y-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-3xl font-semibold">Match results</h2>
                <p className="text-sm text-white/60">
                  Displaying the strongest alignment first. Keep scrolling to preview additional providers.
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportSelected}
                disabled={selectedProviders.length === 0}
                className="inline-flex items-center justify-center rounded-full border border-cyan-400 bg-transparent px-6 py-2 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/10 disabled:cursor-not-allowed disabled:border-white/20 disabled:text-white/30"
              >
                Export selected ({selectedProviders.length})
              </button>
            </div>

            {selectableMatches.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-white/5 p-10 text-center text-sm text-white/60">
                No strong matches yet. Try widening your ranges or selecting additional financing types.
              </div>
            ) : (
              <div className="grid gap-6 lg:grid-cols-2">
                {selectableMatches.map((match, index) => renderMatchCard(match, index))}
              </div>
            )}

            {results.otherMatches.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold text-white/80">Preview more providers</h3>
                  <span className="text-xs uppercase tracking-[0.3em] text-white/40">
                    Free account unlocks full details
                  </span>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {results.otherMatches.map((match) => (
                    <div
                      key={match.provider.id}
                      className="relative overflow-hidden rounded-2xl border border-white/5 bg-white/5 p-6"
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-[#05070f]/80 via-[#05070f]/85 to-[#05070f]/90 backdrop-blur" />
                      <div className="relative space-y-2 text-sm text-white/30">
                        <p className="text-base font-semibold text-white/50">
                          {match.provider.name}
                        </p>
                        <p>{match.provider.location ?? 'Location hidden'}</p>
                        <p>Score preview: {match.score}</p>
                        <p className="text-xs text-white/40">
                          Create a free account to reveal full mandate fit and export options.
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

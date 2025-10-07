import { NextResponse } from 'next/server';

import { rankProviders, type DealSearchInput } from '@/lib/matching';
import { prisma } from '@/lib/prisma';

function normalizeArray(input: unknown): string[] {
  if (Array.isArray(input)) {
    return input.map((item) => String(item)).filter(Boolean);
  }

  if (typeof input === 'string' && input.trim().length > 0) {
    return input.split(',').map((item) => item.trim()).filter(Boolean);
  }

  return [];
}

function parseNumber(value: unknown): number | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

export async function POST(request: Request) {
  try {
    const payload = await request.json();

    const criteria: DealSearchInput = {
      checkSize: parseNumber(payload.checkSize),
      ebitda: parseNumber(payload.ebitda),
      revenue: parseNumber(payload.revenue),
      financingTypes: normalizeArray(payload.financingTypes),
      institutionTypes: normalizeArray(payload.institutionTypes),
      sectors: normalizeArray(payload.sectors),
      scenarios: normalizeArray(payload.scenarios),
    };

    const providers = await prisma.capitalProvider.findMany({
      orderBy: { name: 'asc' },
    });

    const ranked = rankProviders(providers, criteria);

    return NextResponse.json({
      criteria,
      ...ranked,
    });
  } catch (error) {
    console.error('Error in /api/search', error);
    return NextResponse.json(
      {
        error: 'Unable to process search right now. Please try again.',
      },
      { status: 500 },
    );
  }
}

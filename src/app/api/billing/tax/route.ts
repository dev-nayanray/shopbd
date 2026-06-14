import { NextRequest, NextResponse } from 'next/server';
import { calculateTax, getTaxRatesByCountry } from '@/lib/billing';
import { observability } from '@/lib/observability';

/**
 * POST /api/billing/tax
 * Calculate tax for a given order/subscription based on region.
 *
 * Body: { country, state?, amount, currency?, taxId?, isBusiness?, productType?, customerCountry? }
 */
export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    const body = await request.json();
    const { country, state, amount, currency, taxId, isBusiness, productType, customerCountry } = body;

    // Validate required fields
    if (!country) {
      return NextResponse.json(
        { success: false, error: 'country is required' },
        { status: 400 },
      );
    }
    if (typeof amount !== 'number' || amount < 0) {
      return NextResponse.json(
        { success: false, error: 'amount must be a non-negative number' },
        { status: 400 },
      );
    }

    const result = await calculateTax({
      country,
      state,
      amount,
      currency,
      taxId,
      isBusiness,
      productType,
      customerCountry,
    });

    observability.metrics.counter('billing.api.tax.calculated', 'Tax calculations performed', { country });
    observability.measureApiResponse('POST', '/api/billing/tax', 200, Date.now() - startTime);

    return NextResponse.json({
      success: true,
      data: {
        country: country.toUpperCase(),
        state: state?.toUpperCase(),
        originalAmount: amount,
        taxRate: result.taxRate,
        taxAmount: result.taxAmount,
        totalWithTax: result.totalWithTax,
        taxType: result.taxType,
        taxName: result.taxName,
        isReverseCharge: result.isReverseCharge,
        breakdown: result.breakdown,
        currency: currency || 'USD',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to calculate tax';

    observability.metrics.counter('billing.api.tax.error', 'Tax calculation errors', {});
    observability.measureApiResponse('POST', '/api/billing/tax', 500, Date.now() - startTime);

    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}

/**
 * GET /api/billing/tax
 * Get all available tax rates by country (for reference/configuration).
 *
 * Query params: country (optional — filter to a specific country)
 */
export async function GET(request: NextRequest) {
  const startTime = Date.now();

  try {
    const { searchParams } = new URL(request.url);
    const country = searchParams.get('country');

    const allRates = getTaxRatesByCountry();

    let data: Record<string, { rate: number; name: string; type: string; reverseChargeEligible?: boolean }>;

    if (country) {
      const upperCountry = country.toUpperCase();
      if (allRates[upperCountry]) {
        data = { [upperCountry]: allRates[upperCountry] };
      } else {
        return NextResponse.json(
          { success: false, error: `No tax rates found for country: ${country}` },
          { status: 404 },
        );
      }
    } else {
      data = allRates;
    }

    observability.metrics.counter('billing.api.tax.rates_queried', 'Tax rate lookup queries', {});
    observability.measureApiResponse('GET', '/api/billing/tax', 200, Date.now() - startTime);

    return NextResponse.json({
      success: true,
      data,
      count: Object.keys(data).length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to get tax rates';

    observability.measureApiResponse('GET', '/api/billing/tax', 500, Date.now() - startTime);

    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}

/**
 * Handle CORS preflight requests.
 */
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Tenant-Id',
      'Access-Control-Max-Age': '86400',
    },
  });
}

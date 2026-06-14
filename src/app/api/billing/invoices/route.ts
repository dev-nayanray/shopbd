import { NextRequest, NextResponse } from 'next/server';
import { listInvoices, generateInvoice, processInvoice } from '@/lib/billing';
import { observability } from '@/lib/observability';

/**
 * GET /api/billing/invoices
 * List invoices with filtering and pagination.
 *
 * Query params: tenantId, subscriptionId, status, startDate, endDate, page, limit, sortBy, sortOrder
 */
export async function GET(request: NextRequest) {
  const startTime = Date.now();

  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId');
    const subscriptionId = searchParams.get('subscriptionId');
    const status = searchParams.get('status');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = (searchParams.get('sortOrder') || 'desc') as 'asc' | 'desc';

    // Validate pagination
    if (isNaN(page) || page < 1) {
      return NextResponse.json(
        { success: false, error: 'page must be a positive integer' },
        { status: 400 },
      );
    }
    if (isNaN(limit) || limit < 1) {
      return NextResponse.json(
        { success: false, error: 'limit must be a positive integer' },
        { status: 400 },
      );
    }

    const validStatuses = ['draft', 'pending', 'paid', 'failed', 'void', 'refunded'];
    if (status && !validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, error: `status must be one of: ${validStatuses.join(', ')}` },
        { status: 400 },
      );
    }

    const validSortFields = ['createdAt', 'amount', 'dueDate', 'status'];
    if (!validSortFields.includes(sortBy)) {
      return NextResponse.json(
        { success: false, error: `sortBy must be one of: ${validSortFields.join(', ')}` },
        { status: 400 },
      );
    }

    const result = await listInvoices({
      tenantId: tenantId || undefined,
      subscriptionId: subscriptionId || undefined,
      status: status || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      page,
      limit,
      sortBy,
      sortOrder,
    });

    observability.metrics.counter('billing.api.invoices.listed', 'Invoice list queries', {});
    observability.measureApiResponse('GET', '/api/billing/invoices', 200, Date.now() - startTime);

    return NextResponse.json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to list invoices';

    observability.metrics.counter('billing.api.invoices.error', 'Invoice list errors', {});
    observability.measureApiResponse('GET', '/api/billing/invoices', 500, Date.now() - startTime);

    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}

/**
 * POST /api/billing/invoices
 * Generate a new invoice for a subscription or process an existing invoice.
 *
 * Body for generate: { action: 'generate', subscriptionId, billingPeriod?, includeUsage?, customLineItems?, paymentTerms? }
 * Body for process:  { action: 'process', invoiceId, processAction: 'pay' | 'void' | 'refund' }
 */
export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    const body = await request.json();
    const action = body.action || 'generate';

    if (action === 'generate') {
      const { subscriptionId, billingPeriod, includeUsage, customLineItems, paymentTerms } = body;

      if (!subscriptionId) {
        return NextResponse.json(
          { success: false, error: 'subscriptionId is required' },
          { status: 400 },
        );
      }

      const invoice = await generateInvoice(subscriptionId, {
        billingPeriod,
        includeUsage,
        customLineItems,
        paymentTerms,
      });

      observability.metrics.counter('billing.api.invoices.generated', 'Invoices generated via API', {});
      observability.measureApiResponse('POST', '/api/billing/invoices', 201, Date.now() - startTime);

      return NextResponse.json(
        { success: true, data: invoice },
        { status: 201 },
      );
    }

    if (action === 'process') {
      const { invoiceId, processAction } = body;

      if (!invoiceId || !processAction) {
        return NextResponse.json(
          { success: false, error: 'invoiceId and processAction are required' },
          { status: 400 },
        );
      }

      const validActions = ['pay', 'void', 'refund'];
      if (!validActions.includes(processAction)) {
        return NextResponse.json(
          { success: false, error: `processAction must be one of: ${validActions.join(', ')}` },
          { status: 400 },
        );
      }

      await processInvoice(invoiceId, processAction);

      observability.metrics.counter('billing.api.invoices.processed', 'Invoices processed via API', { action: processAction });
      observability.measureApiResponse('POST', '/api/billing/invoices', 200, Date.now() - startTime);

      return NextResponse.json({
        success: true,
        message: `Invoice ${invoiceId} has been ${processAction === 'pay' ? 'paid' : processAction === 'void' ? 'voided' : 'refunded'}`,
      });
    }

    return NextResponse.json(
      { success: false, error: 'action must be "generate" or "process"' },
      { status: 400 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to process invoice request';

    observability.metrics.counter('billing.api.invoices.error', 'Invoice POST errors', {});
    observability.measureApiResponse('POST', '/api/billing/invoices', 500, Date.now() - startTime);

    if (message.includes('not found')) {
      return NextResponse.json(
        { success: false, error: message },
        { status: 404 },
      );
    }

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

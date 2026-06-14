// ============ DEVELOPER SDK ROUTE - GENERATE & DOWNLOAD ============

import { NextRequest, NextResponse } from 'next/server';
import { generateSdk, getSdkAsString, type SdkGenerationOptions } from '@/lib/developer/sdk-generator';
import { observability } from '@/lib/observability';
import { rateLimit, getClientKey } from '@/lib/rate-limit';

/**
 * GET /api/developer/sdk
 * Generate and download the TypeScript SDK.
 */
export async function GET(request: NextRequest) {
  const startTime = Date.now();

  try {
    // Rate limiting
    const rateLimitResult = rateLimit(getClientKey(request, 'developer:sdk'), {
      windowMs: 60 * 1000,
      maxRequests: 5,
    });

    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { success: false, error: 'Rate limit exceeded', retryAfter: rateLimitResult.retryAfter },
        {
          status: 429,
          headers: {
            'Retry-After': String(rateLimitResult.retryAfter),
          },
        }
      );
    }

    const url = new URL(request.url);
    const format = url.searchParams.get('format') ?? 'json';
    const download = url.searchParams.get('download') === 'true';

    const options: SdkGenerationOptions = {
      includeWebhookTypes: url.searchParams.get('includeWebhooks') !== 'false',
      includeApiClient: url.searchParams.get('includeClient') !== 'false',
      includeDocumentation: url.searchParams.get('includeDocs') !== 'false',
      moduleName: url.searchParams.get('moduleName') ?? 'CommerceOS',
      baseUrl: url.searchParams.get('baseUrl') ?? 'https://api.shopbd.com',
    };

    const sdk = generateSdk(options);

    const durationMs = Date.now() - startTime;
    observability.measureApiResponse('GET', '/api/developer/sdk', 200, durationMs);

    if (download || format === 'ts') {
      // Return as downloadable TypeScript file
      const sdkString = getSdkAsString(options);

      return new NextResponse(sdkString, {
        headers: {
          'Content-Type': 'text/typescript',
          'Content-Disposition': 'attachment; filename="commerceos-sdk.ts"',
          'X-RateLimit-Limit': '5',
          'X-RateLimit-Remaining': String(rateLimitResult.remaining),
          'X-RateLimit-Reset': String(Math.ceil(rateLimitResult.resetTime / 1000)),
        },
      });
    }

    // Default: return as JSON with all sections
    return NextResponse.json({
      success: true,
      data: {
        types: sdk.types.map((t) => ({ name: t.name, content: t.content })),
        apiClient: sdk.apiClient,
        webhookTypes: sdk.webhookTypes.map((t) => ({ name: t.name, content: t.content })),
        documentation: sdk.documentation,
        indexFile: sdk.indexFile,
      },
      meta: {
        format: 'typescript',
        moduleName: options.moduleName,
        baseUrl: options.baseUrl,
        generatedAt: new Date().toISOString(),
      },
    }, {
      headers: {
        'X-RateLimit-Limit': '5',
        'X-RateLimit-Remaining': String(rateLimitResult.remaining),
        'X-RateLimit-Reset': String(Math.ceil(rateLimitResult.resetTime / 1000)),
      },
    });
  } catch (error) {
    const durationMs = Date.now() - startTime;
    observability.measureApiResponse('GET', '/api/developer/sdk', 500, durationMs);

    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Failed to generate SDK' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest) {
  try {
    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');

    if (!tenantId) {
      return NextResponse.json({ success: false, error: 'Tenant ID is required' }, { status: 400 });
    }

    let config = await db.searchConfig.findUnique({ where: { tenantId } });
    if (!config) {
      config = await db.searchConfig.create({
        data: {
          tenantId,
          engine: 'database',
          synonyms: JSON.stringify([]),
          stopWords: JSON.stringify(['the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being']),
          rankingRules: JSON.stringify(['typo', 'words', 'proximity', 'attribute', 'sort', 'exactness']),
          facetFields: JSON.stringify(['category', 'brand', 'price', 'rating']),
          searchableFields: JSON.stringify(['name', 'description', 'sku', 'tags']),
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        ...config,
        synonyms: parseJsonField(config.synonyms, []),
        stopWords: parseJsonField(config.stopWords, []),
        rankingRules: parseJsonField(config.rankingRules, []),
        facetFields: parseJsonField(config.facetFields, []),
        searchableFields: parseJsonField(config.searchableFields, []),
      },
    });
  } catch (error) {
    console.error('Error fetching search config:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch search config' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');

    if (!tenantId) {
      return NextResponse.json({ success: false, error: 'Tenant ID is required' }, { status: 400 });
    }

    const body = await request.json();
    const { engine, endpoint, indexName, synonyms, stopWords, rankingRules, facetFields, searchableFields } = body;

    const data: Record<string, unknown> = {};
    if (engine) data.engine = engine;
    if (endpoint !== undefined) data.endpoint = endpoint;
    if (indexName !== undefined) data.indexName = indexName;
    if (synonyms) data.synonyms = JSON.stringify(synonyms);
    if (stopWords) data.stopWords = JSON.stringify(stopWords);
    if (rankingRules) data.rankingRules = JSON.stringify(rankingRules);
    if (facetFields) data.facetFields = JSON.stringify(facetFields);
    if (searchableFields) data.searchableFields = JSON.stringify(searchableFields);

    const config = await db.searchConfig.upsert({
      where: { tenantId },
      update: data,
      create: { tenantId, ...data },
    });

    return NextResponse.json({
      success: true,
      data: {
        ...config,
        synonyms: parseJsonField(config.synonyms, []),
        stopWords: parseJsonField(config.stopWords, []),
        rankingRules: parseJsonField(config.rankingRules, []),
        facetFields: parseJsonField(config.facetFields, []),
        searchableFields: parseJsonField(config.searchableFields, []),
      },
    });
  } catch (error) {
    console.error('Error updating search config:', error);
    return NextResponse.json({ success: false, error: 'Failed to update search config' }, { status: 500 });
  }
}

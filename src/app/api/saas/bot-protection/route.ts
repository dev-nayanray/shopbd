import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest) {
  try {
    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');

    const where: Record<string, unknown> = {};
    if (tenantId) where.tenantId = tenantId;
    else where.tenantId = null;

    let config = await db.botProtectionConfig.findFirst({ where });

    if (!config) {
      config = await db.botProtectionConfig.create({
        data: {
          tenantId: tenantId || null,
          enabled: true,
          challengeType: 'captcha',
          blockPatterns: JSON.stringify([]),
          rateLimiting: JSON.stringify({ windowMs: 60000, maxRequests: 100 }),
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        ...config,
        blockPatterns: parseJsonField(config.blockPatterns, []),
        rateLimiting: parseJsonField(config.rateLimiting, {}),
      },
    });
  } catch (error) {
    console.error('Error fetching bot protection config:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch bot protection config' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');
    const body = await request.json();
    const { enabled, challengeType, siteKey, secretKey, blockPatterns, rateLimiting } = body;

    const where: Record<string, unknown> = {};
    if (tenantId) where.tenantId = tenantId;
    else where.tenantId = null;

    const existing = await db.botProtectionConfig.findFirst({ where });

    const data: Record<string, unknown> = {};
    if (enabled !== undefined) data.enabled = enabled;
    if (challengeType) data.challengeType = challengeType;
    if (siteKey !== undefined) data.siteKey = siteKey;
    if (secretKey !== undefined) data.secretKey = secretKey;
    if (blockPatterns) data.blockPatterns = JSON.stringify(blockPatterns);
    if (rateLimiting) data.rateLimiting = JSON.stringify(rateLimiting);

    let config;
    if (existing) {
      config = await db.botProtectionConfig.update({ where: { id: existing.id }, data });
    } else {
      config = await db.botProtectionConfig.create({
        data: {
          tenantId: tenantId || null,
          ...data,
          blockPatterns: data.blockPatterns ? String(data.blockPatterns) : JSON.stringify([]),
          rateLimiting: data.rateLimiting ? String(data.rateLimiting) : JSON.stringify({}),
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        ...config,
        blockPatterns: parseJsonField(config.blockPatterns, []),
        rateLimiting: parseJsonField(config.rateLimiting, {}),
      },
    });
  } catch (error) {
    console.error('Error updating bot protection config:', error);
    return NextResponse.json({ success: false, error: 'Failed to update bot protection config' }, { status: 500 });
  }
}

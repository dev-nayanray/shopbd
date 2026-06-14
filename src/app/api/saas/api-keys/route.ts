import { randomBytes } from 'crypto';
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

    const apiKeys = await db.apiKey.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });

    const sanitized = apiKeys.map(k => ({
      ...k,
      key: k.key.substring(0, 8) + '...' + k.key.substring(k.key.length - 4),
      permissions: parseJsonField(k.permissions, []),
    }));

    return NextResponse.json({ success: true, data: sanitized });
  } catch (error) {
    console.error('Error listing API keys:', error);
    return NextResponse.json({ success: false, error: 'Failed to list API keys' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');
    if (!tenantId) {
      return NextResponse.json({ success: false, error: 'Tenant ID is required' }, { status: 400 });
    }

    const body = await request.json();
    const { name, type, permissions, expiresAt } = body;

    if (!name) {
      return NextResponse.json({ success: false, error: 'name is required' }, { status: 400 });
    }

    const key = `sk_${type === 'public' ? 'pub' : type === 'secret' ? 'sec' : 'prv'}_${randomBytes(24).toString('hex')}`;

    const apiKey = await db.apiKey.create({
      data: {
        tenantId,
        name,
        key,
        type: type || 'private',
        permissions: JSON.stringify(permissions || ['read']),
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        ...apiKey,
        permissions: parseJsonField(apiKey.permissions, []),
      },
    }, { status: 201 });
  } catch (error) {
    console.error('Error generating API key:', error);
    return NextResponse.json({ success: false, error: 'Failed to generate API key' }, { status: 500 });
  }
}

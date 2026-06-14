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

    const connections = await db.ssoConnection.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    const enriched = connections.map(c => ({
      ...c,
      config: parseJsonField(c.config, {}),
    }));

    return NextResponse.json({ success: true, data: enriched });
  } catch (error) {
    console.error('Error listing SSO connections:', error);
    return NextResponse.json({ success: false, error: 'Failed to list SSO connections' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');
    const body = await request.json();
    const { provider, name, config, isActive } = body;

    if (!provider || !name || !config) {
      return NextResponse.json({ success: false, error: 'provider, name, and config are required' }, { status: 400 });
    }

    const validProviders = ['saml', 'oidc', 'oauth2'];
    if (!validProviders.includes(provider)) {
      return NextResponse.json({ success: false, error: `provider must be one of: ${validProviders.join(', ')}` }, { status: 400 });
    }

    const connection = await db.ssoConnection.create({
      data: {
        tenantId: tenantId || null,
        provider,
        name,
        config: JSON.stringify(config),
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json({ success: true, data: { ...connection, config: parseJsonField(connection.config, {}) } }, { status: 201 });
  } catch (error) {
    console.error('Error creating SSO connection:', error);
    return NextResponse.json({ success: false, error: 'Failed to create SSO connection' }, { status: 500 });
  }
}

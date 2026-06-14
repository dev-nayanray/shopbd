import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const tenant = await db.tenant.findUnique({
      where: { id },
      include: {
        subscription: { include: { invoices: true, usageRecords: true } },
        themeConfig: true,
        users: true,
        apiKeys: { where: { isActive: true }, select: { id: true, name: true, type: true, lastUsedAt: true } },
        webhooks: { where: { isActive: true }, select: { id: true, url: true, events: true } },
        plugins: { include: { plugin: { select: { id: true, name: true, slug: true } } } },
        searchConfig: true,
        _count: { select: { analytics: true } },
      },
    });

    if (!tenant) {
      return NextResponse.json({ success: false, error: 'Tenant not found' }, { status: 404 });
    }

    const enriched = {
      ...tenant,
      settings: parseJsonField(tenant.settings, {}),
      features: parseJsonField(tenant.features, []),
      limits: parseJsonField(tenant.limits, {}),
      subscription: tenant.subscription ? {
        ...tenant.subscription,
      } : null,
      webhooks: tenant.webhooks.map(w => ({ ...w, events: parseJsonField(w.events, []) })),
      plugins: tenant.plugins.map(p => ({ ...p, config: parseJsonField(p.config, {}) })),
    };

    return NextResponse.json({ success: true, data: enriched });
  } catch (error) {
    console.error('Error fetching tenant:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch tenant' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await db.tenant.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Tenant not found' }, { status: 404 });
    }

    const allowedFields = ['name', 'logo', 'favicon', 'customDomain', 'plan', 'locale', 'currency', 'timezone', 'dbStrategy', 'ownerEmail', 'ownerName'];
    const data: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) data[field] = body[field];
    }

    if (body.settings) data.settings = JSON.stringify(body.settings);
    if (body.features) data.features = JSON.stringify(body.features);
    if (body.limits) data.limits = JSON.stringify(body.limits);

    const tenant = await db.tenant.update({ where: { id }, data });
    return NextResponse.json({ success: true, data: tenant });
  } catch (error) {
    console.error('Error updating tenant:', error);
    return NextResponse.json({ success: false, error: 'Failed to update tenant' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const existing = await db.tenant.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Tenant not found' }, { status: 404 });
    }

    const tenant = await db.tenant.update({
      where: { id },
      data: { status: 'archived' },
    });

    return NextResponse.json({ success: true, data: tenant });
  } catch (error) {
    console.error('Error archiving tenant:', error);
    return NextResponse.json({ success: false, error: 'Failed to archive tenant' }, { status: 500 });
  }
}

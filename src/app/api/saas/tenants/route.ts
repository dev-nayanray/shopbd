import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const plan = searchParams.get('plan');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (plan) where.plan = plan;
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { slug: { contains: search } },
        { subdomain: { contains: search } },
        { ownerEmail: { contains: search } },
      ];
    }

    const skip = (page - 1) * limit;
    const [tenants, total] = await Promise.all([
      db.tenant.findMany({
        where,
        include: {
          subscription: { select: { id: true, planId: true, status: true, currentPeriodEnd: true } },
          _count: { select: { users: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      db.tenant.count({ where }),
    ]);

    const enriched = tenants.map((t) => ({
      ...t,
      settings: parseJsonField(t.settings, {}),
      features: parseJsonField(t.features, []),
      limits: parseJsonField(t.limits, {}),
    }));

    return NextResponse.json({
      success: true,
      data: enriched,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error listing tenants:', error);
    return NextResponse.json({ success: false, error: 'Failed to list tenants' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, slug, subdomain, customDomain, logo, favicon, plan, ownerEmail, ownerName, locale, currency, timezone, dbStrategy, trialDays } = body;

    if (!name || !slug || !subdomain || !ownerEmail) {
      return NextResponse.json({ success: false, error: 'name, slug, subdomain, and ownerEmail are required' }, { status: 400 });
    }

    const existing = await db.tenant.findFirst({
      where: { OR: [{ slug }, { subdomain }] },
    });
    if (existing) {
      return NextResponse.json({ success: false, error: 'Tenant with this slug or subdomain already exists' }, { status: 409 });
    }

    const trialEndsAt = trialDays ? new Date(Date.now() + trialDays * 86400000) : new Date(Date.now() + 14 * 86400000);

    const tenant = await db.tenant.create({
      data: {
        name,
        slug,
        subdomain,
        customDomain: customDomain || null,
        logo: logo || null,
        favicon: favicon || null,
        plan: plan || 'free',
        dbStrategy: dbStrategy || 'shared',
        settings: JSON.stringify({}),
        features: JSON.stringify([]),
        limits: JSON.stringify({ maxProducts: 100, maxOrders: 500, maxUsers: 5, storage: 500 }),
        locale: locale || 'en',
        currency: currency || 'BDT',
        timezone: timezone || 'Asia/Dhaka',
        ownerEmail,
        ownerName: ownerName || null,
        trialEndsAt,
      },
    });

    return NextResponse.json({ success: true, data: tenant }, { status: 201 });
  } catch (error) {
    console.error('Error creating tenant:', error);
    return NextResponse.json({ success: false, error: 'Failed to create tenant' }, { status: 500 });
  }
}

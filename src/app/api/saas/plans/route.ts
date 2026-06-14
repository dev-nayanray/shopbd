import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const active = searchParams.get('active');

    const where: Record<string, unknown> = {};
    if (active === 'true') where.isActive = true;

    const plans = await db.subscriptionPlan.findMany({
      where,
      orderBy: { sortOrder: 'asc' },
    });

    const enriched = plans.map(p => ({
      ...p,
      features: parseJsonField(p.features, []),
      limits: parseJsonField(p.limits, {}),
    }));

    return NextResponse.json({ success: true, data: enriched });
  } catch (error) {
    console.error('Error listing plans:', error);
    return NextResponse.json({ success: false, error: 'Failed to list plans' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, slug, description, priceMonthly, priceYearly, trialDays, features, limits, sortOrder, stripePriceIdMonthly, stripePriceIdYearly } = body;

    if (!name || !slug || priceMonthly === undefined || priceYearly === undefined) {
      return NextResponse.json({ success: false, error: 'name, slug, priceMonthly, and priceYearly are required' }, { status: 400 });
    }

    const existing = await db.subscriptionPlan.findFirst({ where: { OR: [{ name }, { slug }] } });
    if (existing) {
      return NextResponse.json({ success: false, error: 'Plan with this name or slug already exists' }, { status: 409 });
    }

    const plan = await db.subscriptionPlan.create({
      data: {
        name,
        slug,
        description: description || null,
        priceMonthly,
        priceYearly,
        trialDays: trialDays ?? 14,
        features: JSON.stringify(features || []),
        limits: JSON.stringify(limits || {}),
        sortOrder: sortOrder ?? 0,
        stripePriceIdMonthly: stripePriceIdMonthly || null,
        stripePriceIdYearly: stripePriceIdYearly || null,
      },
    });

    return NextResponse.json({ success: true, data: plan }, { status: 201 });
  } catch (error) {
    console.error('Error creating plan:', error);
    return NextResponse.json({ success: false, error: 'Failed to create plan' }, { status: 500 });
  }
}

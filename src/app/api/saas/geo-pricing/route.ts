import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const country = searchParams.get('country');
    const currency = searchParams.get('currency');
    const active = searchParams.get('active');

    const where: Record<string, unknown> = {};
    if (country) where.country = country;
    if (currency) where.currency = currency;
    if (active === 'true') where.isActive = true;

    const rules = await db.geoPricingRule.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ success: true, data: rules });
  } catch (error) {
    console.error('Error listing geo pricing rules:', error);
    return NextResponse.json({ success: false, error: 'Failed to list geo pricing rules' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { country, currency, markupPercent, discountPercent, isActive } = body;

    if (!country || !currency) {
      return NextResponse.json({ success: false, error: 'country and currency are required' }, { status: 400 });
    }

    const rule = await db.geoPricingRule.create({
      data: {
        country,
        currency,
        markupPercent: markupPercent ?? 0,
        discountPercent: discountPercent ?? 0,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json({ success: true, data: rule }, { status: 201 });
  } catch (error) {
    console.error('Error creating geo pricing rule:', error);
    return NextResponse.json({ success: false, error: 'Failed to create geo pricing rule' }, { status: 500 });
  }
}

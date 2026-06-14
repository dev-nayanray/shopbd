import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const country = searchParams.get('country');
    const state = searchParams.get('state');
    const active = searchParams.get('active');
    const type = searchParams.get('type');

    const where: Record<string, unknown> = {};
    if (country) where.country = country;
    if (state) where.state = state;
    if (active === 'true') where.isActive = true;
    if (type) where.type = type;

    const taxRules = await db.taxRule.findMany({
      where,
      orderBy: [{ priority: 'asc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json({ success: true, data: taxRules });
  } catch (error) {
    console.error('Error listing tax rules:', error);
    return NextResponse.json({ success: false, error: 'Failed to list tax rules' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, country, state, rate, type, isActive, priority } = body;

    if (!name || rate === undefined) {
      return NextResponse.json({ success: false, error: 'name and rate are required' }, { status: 400 });
    }

    const taxRule = await db.taxRule.create({
      data: {
        name,
        country: country || null,
        state: state || null,
        rate,
        type: type || 'vat',
        isActive: isActive !== undefined ? isActive : true,
        priority: priority ?? 0,
      },
    });

    return NextResponse.json({ success: true, data: taxRule }, { status: 201 });
  } catch (error) {
    console.error('Error creating tax rule:', error);
    return NextResponse.json({ success: false, error: 'Failed to create tax rule' }, { status: 500 });
  }
}

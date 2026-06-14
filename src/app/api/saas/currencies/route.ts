import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const active = searchParams.get('active');

    const where: Record<string, unknown> = {};
    if (active === 'true') where.isActive = true;

    const currencies = await db.currency.findMany({
      where,
      orderBy: { sortOrder: 'asc' },
    });

    return NextResponse.json({ success: true, data: currencies });
  } catch (error) {
    console.error('Error listing currencies:', error);
    return NextResponse.json({ success: false, error: 'Failed to list currencies' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code, name, symbol, exchangeRate, isActive, sortOrder } = body;

    if (!code || !name || !symbol) {
      return NextResponse.json({ success: false, error: 'code, name, and symbol are required' }, { status: 400 });
    }

    const existing = await db.currency.findUnique({ where: { code } });
    if (existing) {
      return NextResponse.json({ success: false, error: 'Currency with this code already exists' }, { status: 409 });
    }

    const currency = await db.currency.create({
      data: {
        code: code.toUpperCase(),
        name,
        symbol,
        exchangeRate: exchangeRate ?? 1,
        isActive: isActive !== undefined ? isActive : true,
        sortOrder: sortOrder ?? 0,
      },
    });

    return NextResponse.json({ success: true, data: currency }, { status: 201 });
  } catch (error) {
    console.error('Error adding currency:', error);
    return NextResponse.json({ success: false, error: 'Failed to add currency' }, { status: 500 });
  }
}

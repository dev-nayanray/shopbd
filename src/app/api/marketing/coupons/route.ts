import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const type = searchParams.get('type') || '';
    const sort = searchParams.get('sort') || 'createdAt';
    const order = searchParams.get('order') || 'desc';

    const where: Record<string, unknown> = {};
    if (status === 'active') where.isActive = true;
    if (status === 'inactive') where.isActive = false;
    if (type) where.type = type;
    if (search) where.code = { contains: search.toUpperCase() };

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = { [sort]: order };

    const [coupons, total] = await Promise.all([
      db.coupon.findMany({
        where,
        orderBy,
        skip,
        take: limit,
      }),
      db.coupon.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: coupons,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching coupons:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch coupons' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code, type, value, minOrderAmount, maxDiscount, usageLimit, startDate, endDate, isActive, appliesTo } = body;

    if (!code || !type || !value) {
      return NextResponse.json(
        { success: false, error: 'code, type, and value are required' },
        { status: 400 }
      );
    }

    // Check if code already exists
    const existing = await db.coupon.findUnique({ where: { code: code.toUpperCase() } });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Coupon code already exists' },
        { status: 400 }
      );
    }

    const coupon = await db.coupon.create({
      data: {
        code: code.toUpperCase(),
        type,
        value: parseFloat(String(value)),
        minOrderAmount: parseFloat(String(minOrderAmount)) || 0,
        maxDiscount: maxDiscount ? parseFloat(String(maxDiscount)) : null,
        usageLimit: usageLimit ? parseInt(String(usageLimit)) : null,
        usedCount: 0,
        startDate: startDate ? new Date(startDate) : new Date(),
        endDate: endDate ? new Date(endDate) : new Date(Date.now() + 30 * 86400000),
        isActive: isActive !== undefined ? isActive : true,
        applicableCategories: appliesTo && appliesTo !== 'all' ? JSON.stringify([appliesTo]) : '[]',
        applicableProducts: '[]',
        applicableVendors: '[]',
      },
    });

    return NextResponse.json(
      { success: true, data: coupon, message: 'Coupon created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating coupon:', error);
    return NextResponse.json({ success: false, error: 'Failed to create coupon' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const sort = searchParams.get('sort') || 'createdAt';
    const order = searchParams.get('order') || 'desc';

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { code: { contains: search } },
        { user: { name: { contains: search } } },
        { user: { email: { contains: search } } },
      ];
    }

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = { [sort]: order };

    const [affiliates, total] = await Promise.all([
      db.affiliate.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true, avatar: true } },
          _count: { select: { clicks: true, commissions: true } },
        },
        orderBy,
        skip,
        take: limit,
      }),
      db.affiliate.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: affiliates,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching affiliates:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch affiliates' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, commissionRate } = body;

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'userId is required' },
        { status: 400 }
      );
    }

    // Check if already an affiliate
    const existing = await db.affiliate.findUnique({ where: { userId } });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'User is already an affiliate' },
        { status: 400 }
      );
    }

    // Generate affiliate code
    const code = `AFF-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    let finalCode = code;
    while (await db.affiliate.findUnique({ where: { code: finalCode } })) {
      finalCode = `AFF-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 8)}`;
    }

    const affiliate = await db.affiliate.create({
      data: {
        userId,
        code: finalCode,
        commissionRate: commissionRate || 5,
        status: 'active',
      },
      include: {
        user: { select: { id: true, name: true, email: true, avatar: true } },
      },
    });

    return NextResponse.json(
      { success: true, data: affiliate, message: 'Affiliate registered successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error registering affiliate:', error);
    return NextResponse.json({ success: false, error: 'Failed to register affiliate' }, { status: 500 });
  }
}

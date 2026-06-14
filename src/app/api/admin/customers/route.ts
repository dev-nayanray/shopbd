import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search');
    const status = searchParams.get('status');
    const groupId = searchParams.get('groupId');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const dateFrom = searchParams.get('dateFrom');
    const dateTo = searchParams.get('dateTo');

    const where: Record<string, unknown> = { role: 'customer' };

    if (status) where.status = status;
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { phone: { contains: search } },
      ];
    }
    if (dateFrom || dateTo) {
      where.createdAt = {
        ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
        ...(dateTo ? { lte: new Date(dateTo) } : {}),
      };
    }

    if (groupId) {
      where.groupMembers = { some: { groupId } };
    }

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = {};
    orderBy[sortBy] = sortOrder;

    const [customers, total] = await Promise.all([
      db.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          avatar: true,
          role: true,
          status: true,
          loyaltyPoints: true,
          referralCode: true,
          lastLoginAt: true,
          loginCount: true,
          createdAt: true,
          _count: { select: { orders: true } },
          _sum: { select: { orders: { totalAmount: true } } },
          groupMembers: {
            select: { group: { select: { id: true, name: true, color: true } } },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      db.user.count({ where }),
    ]);

    const formatted = customers.map((c) => ({
      id: c.id,
      name: c.name,
      email: c.email,
      phone: c.phone,
      avatar: c.avatar,
      role: c.role,
      status: c.status,
      loyaltyPoints: c.loyaltyPoints,
      referralCode: c.referralCode,
      lastLoginAt: c.lastLoginAt,
      loginCount: c.loginCount,
      createdAt: c.createdAt,
      ordersCount: c._count.orders,
      totalSpent: c._sum.orders?.totalAmount || 0,
      groups: c.groupMembers.map((gm) => gm.group),
    }));

    return NextResponse.json({
      customers: formatted,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching customers:', error);
    return NextResponse.json({ error: 'Failed to fetch customers' }, { status: 500 });
  }
}

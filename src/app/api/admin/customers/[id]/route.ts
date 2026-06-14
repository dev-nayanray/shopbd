import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const customer = await db.user.findUnique({
      where: { id },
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
        referredBy: true,
        lastLoginAt: true,
        loginCount: true,
        createdAt: true,
        updatedAt: true,
        addresses: true,
        orders: {
          select: {
            id: true,
            orderNumber: true,
            status: true,
            totalAmount: true,
            paymentStatus: true,
            createdAt: true,
            _count: { select: { items: true } },
            items: {
              select: { productName: true, quantity: true, totalPrice: true, productImage: true },
              take: 3,
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
        loyaltyTransactions: {
          select: { id: true, points: true, type: true, reason: true, referenceId: true, createdAt: true },
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
        groupMembers: {
          select: { group: { select: { id: true, name: true, color: true, discount: true } } },
        },
        reviews: {
          select: { id: true, rating: true, comment: true, createdAt: true, product: { select: { name: true } } },
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
        supportTickets: {
          select: { id: true, subject: true, status: true, priority: true, createdAt: true },
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
        notifications: {
          select: { id: true, title: true, type: true, isRead: true, createdAt: true },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        _count: { select: { orders: true, reviews: true, wishlistItems: true } },
        _sum: { select: { orders: { totalAmount: true } } },
        referralReceived: {
          select: { id: true, code: true, status: true, rewardType: true, rewardAmount: true, createdAt: true },
        },
        referralsMade: {
          select: { id: true, code: true, status: true, rewardType: true, rewardAmount: true, createdAt: true, referred: { select: { id: true, name: true, email: true } } },
          take: 20,
        },
      },
    });

    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    const formatted = {
      ...customer,
      ordersCount: customer._count.orders,
      reviewsCount: customer._count.reviews,
      wishlistCount: customer._count.wishlistItems,
      totalSpent: customer._sum.orders?.totalAmount || 0,
      groups: customer.groupMembers.map((gm) => gm.group),
    };

    return NextResponse.json({ customer: formatted });
  } catch (error) {
    console.error('Error fetching customer:', error);
    return NextResponse.json({ error: 'Failed to fetch customer' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, name, phone, loyaltyPoints } = body;

    const updateData: Record<string, unknown> = {};
    if (status !== undefined) updateData.status = status;
    if (name !== undefined) updateData.name = name;
    if (phone !== undefined) updateData.phone = phone;
    if (loyaltyPoints !== undefined) updateData.loyaltyPoints = loyaltyPoints;

    const customer = await db.user.update({
      where: { id },
      data: updateData,
      select: { id: true, name: true, email: true, status: true },
    });

    return NextResponse.json({ customer });
  } catch (error) {
    console.error('Error updating customer:', error);
    return NextResponse.json({ error: 'Failed to update customer' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await db.user.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting customer:', error);
    return NextResponse.json({ error: 'Failed to delete customer' }, { status: 500 });
  }
}

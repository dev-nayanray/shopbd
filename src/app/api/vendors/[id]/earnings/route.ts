import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const vendor = await db.vendorProfile.findUnique({ where: { id } });
    if (!vendor) {
      return NextResponse.json({ success: false, error: 'Vendor not found' }, { status: 404 });
    }

    // Calculate total earnings from completed orders
    const products = await db.product.findMany({
      where: { vendorId: id },
      select: { id: true },
    });
    const productIds = products.map((p) => p.id);

    const completedItems = await db.orderItem.findMany({
      where: {
        productId: { in: productIds },
        order: { status: { in: ['completed', 'delivered'] } },
      },
    });

    const totalEarnings = completedItems.reduce((sum, item) => {
      const rate = item.commissionRate ?? vendor.commissionRate;
      return sum + (item.totalPrice * rate / 100);
    }, 0);

    // Withdrawn amount
    const processedWithdrawals = await db.vendorWithdrawal.findMany({
      where: { vendorId: id, status: { in: ['approved', 'processed'] } },
    });
    const totalWithdrawn = processedWithdrawals.reduce((sum, w) => sum + w.amount, 0);

    // Pending withdrawals
    const pendingWithdrawals = await db.vendorWithdrawal.findMany({
      where: { vendorId: id, status: 'pending' },
    });
    const totalPending = pendingWithdrawals.reduce((sum, w) => sum + w.amount, 0);

    const available = Math.max(0, totalEarnings - totalWithdrawn - totalPending);

    return NextResponse.json({
      success: true,
      data: {
        totalEarnings: Math.round(totalEarnings),
        totalWithdrawn: Math.round(totalWithdrawn),
        totalPending: Math.round(totalPending),
        available: Math.round(available),
        balance: Math.round(vendor.balance),
        commissionRate: vendor.commissionRate,
      },
    });
  } catch (error) {
    console.error('Error fetching vendor earnings:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch vendor earnings' }, { status: 500 });
  }
}

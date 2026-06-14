import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, transactionRef, notes } = body;

    if (!['approved', 'rejected', 'processed'].includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Invalid status. Must be approved, rejected, or processed' },
        { status: 400 }
      );
    }

    const withdrawal = await db.vendorWithdrawal.findUnique({ where: { id } });
    if (!withdrawal) {
      return NextResponse.json({ success: false, error: 'Withdrawal not found' }, { status: 404 });
    }

    const updateData: Record<string, unknown> = { status };
    if (status === 'approved' || status === 'processed') {
      updateData.processedAt = new Date();
      updateData.transactionRef = transactionRef || null;
    }
    if (notes) {
      updateData.notes = notes;
    }

    const updated = await db.vendorWithdrawal.update({
      where: { id },
      data: updateData,
      include: {
        vendor: { select: { id: true, storeName: true } },
      },
    });

    // Create notification for vendor
    if (withdrawal.vendorId) {
      await db.notification.create({
        data: {
          userId: (await db.vendorProfile.findUnique({ where: { id: withdrawal.vendorId } }))?.userId || '',
          title: `Payout ${status}`,
          message: `Your payout of ৳${withdrawal.amount} has been ${status}.`,
          type: status === 'rejected' ? 'warning' : 'success',
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: updated,
      message: `Withdrawal ${status} successfully`,
    });
  } catch (error) {
    console.error('Error updating withdrawal:', error);
    return NextResponse.json({ success: false, error: 'Failed to update withdrawal' }, { status: 500 });
  }
}

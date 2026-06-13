import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; wid: string }> }
) {
  try {
    const { id, wid } = await params;
    const body = await request.json();
    const { status, notes, transactionRef, adminId } = body;

    if (!['approved', 'rejected', 'processed'].includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Invalid status. Must be approved, rejected, or processed' },
        { status: 400 }
      );
    }

    const withdrawal = await db.vendorWithdrawal.findFirst({
      where: { id: wid, vendorId: id },
    });

    if (!withdrawal) {
      return NextResponse.json({ success: false, error: 'Withdrawal not found' }, { status: 404 });
    }

    if (withdrawal.status !== 'pending' && withdrawal.status !== 'approved') {
      return NextResponse.json(
        { success: false, error: `Cannot process withdrawal with status: ${withdrawal.status}` },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = { status };
    if (notes) updateData.notes = notes;
    if (transactionRef) updateData.transactionRef = transactionRef;
    if (status === 'processed') updateData.processedAt = new Date();

    const updated = await db.vendorWithdrawal.update({
      where: { id: wid },
      data: updateData,
    });

    // If rejected, refund the amount to vendor balance
    if (status === 'rejected') {
      await db.vendorProfile.update({
        where: { id },
        data: { balance: { increment: withdrawal.amount } },
      });
    }

    // If processed, update totalEarnings tracking
    if (status === 'processed') {
      await db.vendorProfile.update({
        where: { id },
        data: { totalEarnings: { increment: withdrawal.amount } },
      });
    }

    // Create audit log
    if (adminId) {
      await db.auditLog.create({
        data: {
          userId: adminId,
          action: `withdrawal_${status}`,
          entity: 'VendorWithdrawal',
          entityId: wid,
          newValues: JSON.stringify(updateData),
        },
      });
    }

    // Notify vendor
    const vendor = await db.vendorProfile.findUnique({ where: { id } });
    if (vendor) {
      await db.notification.create({
        data: {
          userId: vendor.userId,
          title: `Withdrawal ${status.charAt(0).toUpperCase() + status.slice(1)}`,
          message: `Your withdrawal request of ${withdrawal.amount} BDT has been ${status}.`,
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
    console.error('Error processing withdrawal:', error);
    return NextResponse.json({ success: false, error: 'Failed to process withdrawal' }, { status: 500 });
  }
}

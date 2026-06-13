import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, adminId } = body;

    if (!['approved', 'verified', 'suspended', 'rejected'].includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Invalid status. Must be approved, verified, suspended, or rejected' },
        { status: 400 }
      );
    }

    const vendor = await db.vendorProfile.findUnique({ where: { id } });
    if (!vendor) {
      return NextResponse.json({ success: false, error: 'Vendor not found' }, { status: 404 });
    }

    const updateData: Record<string, unknown> = { status };
    if (['approved', 'verified'].includes(status)) {
      updateData.verifiedAt = new Date();
    }

    const updated = await db.vendorProfile.update({
      where: { id },
      data: updateData,
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    // Create audit log
    if (adminId) {
      await db.auditLog.create({
        data: {
          userId: adminId,
          action: `vendor_${status}`,
          entity: 'VendorProfile',
          entityId: id,
          newValues: JSON.stringify({ status, verifiedAt: updateData.verifiedAt }),
        },
      });
    }

    // Notify vendor
    await db.notification.create({
      data: {
        userId: vendor.userId,
        title: `Vendor Application ${status.charAt(0).toUpperCase() + status.slice(1)}`,
        message: `Your vendor application for "${vendor.storeName}" has been ${status}.`,
        type: status === 'suspended' || status === 'rejected' ? 'warning' : 'success',
      },
    });

    return NextResponse.json({
      success: true,
      data: updated,
      message: `Vendor ${status} successfully`,
    });
  } catch (error) {
    console.error('Error updating vendor status:', error);
    return NextResponse.json({ success: false, error: 'Failed to update vendor status' }, { status: 500 });
  }
}

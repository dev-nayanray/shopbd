import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { suspend, reason } = body;

    const existing = await db.tenant.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Tenant not found' }, { status: 404 });
    }

    const newStatus = suspend ? 'suspended' : 'active';
    const data: Record<string, unknown> = { status: newStatus };
    if (suspend) data.suspendedAt = new Date();
    else data.suspendedAt = null;

    const tenant = await db.tenant.update({ where: { id }, data });

    await db.auditLog.create({
      data: {
        action: suspend ? 'tenant.suspended' : 'tenant.unsuspended',
        entity: 'Tenant',
        entityId: id,
        newValues: JSON.stringify({ status: newStatus, reason: reason || null }),
      },
    });

    return NextResponse.json({ success: true, data: tenant });
  } catch (error) {
    console.error('Error toggling tenant suspension:', error);
    return NextResponse.json({ success: false, error: 'Failed to update tenant suspension status' }, { status: 500 });
  }
}

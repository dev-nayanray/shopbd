import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const coupon = await db.coupon.findUnique({ where: { id } });

    if (!coupon) {
      return NextResponse.json({ success: false, error: 'Coupon not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: coupon });
  } catch (error) {
    console.error('Error fetching coupon:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch coupon' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const allowedFields = ['code', 'type', 'value', 'minOrderAmount', 'maxDiscount', 'usageLimit', 'startDate', 'endDate', 'isActive', 'applicableCategories', 'applicableProducts', 'applicableVendors'];
    const data: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        if (field === 'value' || field === 'minOrderAmount' || field === 'maxDiscount') {
          data[field] = parseFloat(String(body[field]));
        } else if (field === 'usageLimit') {
          data[field] = body[field] ? parseInt(String(body[field])) : null;
        } else if (field === 'startDate' || field === 'endDate') {
          data[field] = body[field] ? new Date(body[field]) : undefined;
        } else {
          data[field] = body[field];
        }
      }
    }

    const coupon = await db.coupon.update({
      where: { id },
      data,
    });

    return NextResponse.json({ success: true, data: coupon, message: 'Coupon updated' });
  } catch (error) {
    console.error('Error updating coupon:', error);
    return NextResponse.json({ success: false, error: 'Failed to update coupon' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await db.coupon.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Coupon deleted' });
  } catch (error) {
    console.error('Error deleting coupon:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete coupon' }, { status: 500 });
  }
}

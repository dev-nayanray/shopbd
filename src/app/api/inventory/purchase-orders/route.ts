import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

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
        { poNumber: { contains: search } },
        { supplierName: { contains: search } },
      ];
    }

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = { [sort]: order };

    const [purchaseOrders, total] = await Promise.all([
      db.purchaseOrder.findMany({
        where,
        include: {
          _count: { select: { items: true } },
        },
        orderBy,
        skip,
        take: limit,
      }),
      db.purchaseOrder.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: purchaseOrders,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching purchase orders:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch purchase orders' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { vendorId, supplierName, items, notes, expectedDate } = body;

    if (!supplierName || !items || items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'supplierName and items are required' },
        { status: 400 }
      );
    }

    // Validate items
    for (const item of items) {
      if (!item.productId || !item.quantity || !item.unitCost) {
        return NextResponse.json(
          { success: false, error: 'Each item must have productId, quantity, and unitCost' },
          { status: 400 }
        );
      }
    }

    // Calculate total
    const totalAmount = items.reduce(
      (sum: number, item: { quantity: number; unitCost: number }) => sum + (item.quantity * item.unitCost),
      0
    );

    // Generate PO number
    const poCount = await db.purchaseOrder.count();
    const poNumber = `PO-${Date.now()}-${String(poCount + 1).padStart(3, '0')}`;

    const purchaseOrder = await db.purchaseOrder.create({
      data: {
        poNumber,
        vendorId: vendorId || null,
        supplierName,
        status: 'draft',
        totalAmount,
        notes: notes || null,
        expectedDate: expectedDate ? new Date(expectedDate) : null,
        items: {
          create: items.map((item: { productId: string; quantity: number; unitCost: number }) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitCost: item.unitCost,
            totalCost: item.quantity * item.unitCost,
          })),
        },
      },
      include: { items: true },
    });

    return NextResponse.json(
      { success: true, data: purchaseOrder, message: 'Purchase order created' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating purchase order:', error);
    return NextResponse.json({ success: false, error: 'Failed to create purchase order' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const type = searchParams.get('type');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (type) where.type = type;

    const [requests, total] = await Promise.all([
      db.procurementRequest.findMany({
        where,
        include: { items: true },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      db.procurementRequest.count({ where }),
    ]);

    return NextResponse.json({ requests, total, page, limit });
  } catch (error) {
    console.error('SCM Procurement GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch procurement requests' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const procurement = await db.procurementRequest.create({
      data: {
        type: body.type || 'reorder',
        status: body.status || 'draft',
        priority: body.priority || 'normal',
        requestedBy: body.requestedBy,
        notes: body.notes,
        totalAmount: body.totalAmount ?? 0,
        items: {
          create: (body.items || []).map((item: { productId?: string; supplierId?: string; quantity: number; unitPrice?: number; totalPrice?: number; notes?: string }) => ({
            productId: item.productId,
            supplierId: item.supplierId,
            quantity: item.quantity,
            unitPrice: item.unitPrice ?? 0,
            totalPrice: item.totalPrice ?? 0,
            notes: item.notes,
          })),
        },
      },
      include: { items: true },
    });
    return NextResponse.json(procurement, { status: 201 });
  } catch (error) {
    console.error('SCM Procurement POST error:', error);
    return NextResponse.json({ error: 'Failed to create procurement request' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, action, approvedBy } = body;
    if (!id) return NextResponse.json({ error: 'Procurement request ID required' }, { status: 400 });

    let updateData: Record<string, unknown> = {};
    if (action === 'approve') {
      updateData = { status: 'approved', approvedBy };
    } else if (action === 'submit') {
      updateData = { status: 'submitted' };
    } else if (action === 'cancel') {
      updateData = { status: 'cancelled' };
    } else {
      updateData = body;
      delete updateData.id;
      delete updateData.action;
    }

    const procurement = await db.procurementRequest.update({
      where: { id },
      data: updateData,
      include: { items: true },
    });
    return NextResponse.json(procurement);
  } catch (error) {
    console.error('SCM Procurement PUT error:', error);
    return NextResponse.json({ error: 'Failed to update procurement request' }, { status: 500 });
  }
}

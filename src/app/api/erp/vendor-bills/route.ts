import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (status) where.status = status;

    const [bills, total] = await Promise.all([
      db.vendorBill.findMany({
        where,
        skip,
        take: limit,
        orderBy: { billDate: 'desc' },
      }),
      db.vendorBill.count({ where }),
    ]);

    // Summary stats
    const summary = await db.vendorBill.groupBy({
      by: ['status'],
      _sum: { totalAmount: true },
      _count: true,
    });

    return NextResponse.json({ bills, total, summary, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    console.error('ERP vendor bills GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch vendor bills' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const bill = await db.vendorBill.create({
      data: {
        tenantId: body.tenantId || null,
        billNumber: body.billNumber,
        vendorId: body.vendorId || null,
        purchaseOrderId: body.purchaseOrderId || null,
        billDate: new Date(body.billDate),
        dueDate: new Date(body.dueDate),
        subtotal: body.subtotal || 0,
        taxAmount: body.taxAmount || 0,
        totalAmount: body.totalAmount || 0,
        status: body.status || 'pending',
        paidAmount: 0,
      },
    });
    return NextResponse.json(bill, { status: 201 });
  } catch (error) {
    console.error('ERP vendor bill POST error:', error);
    return NextResponse.json({ error: 'Failed to create vendor bill' }, { status: 500 });
  }
}

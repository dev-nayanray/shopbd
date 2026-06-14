import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { code: { contains: search } },
        { email: { contains: search } },
      ];
    }

    const [suppliers, total] = await Promise.all([
      db.supplier.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      db.supplier.count({ where }),
    ]);

    return NextResponse.json({ suppliers, total, page, limit });
  } catch (error) {
    console.error('SCM Suppliers GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch suppliers' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const supplier = await db.supplier.create({
      data: {
        name: body.name,
        code: body.code,
        contactName: body.contactName,
        email: body.email,
        phone: body.phone,
        address: body.address,
        leadTimeDays: body.leadTimeDays ?? 7,
        minimumOrder: body.minimumOrder ?? 0,
        paymentTerms: body.paymentTerms,
        status: body.status || 'active',
      },
    });
    return NextResponse.json(supplier, { status: 201 });
  } catch (error) {
    console.error('SCM Suppliers POST error:', error);
    return NextResponse.json({ error: 'Failed to create supplier' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...data } = body;
    if (!id) return NextResponse.json({ error: 'Supplier ID required' }, { status: 400 });

    const supplier = await db.supplier.update({
      where: { id },
      data,
    });
    return NextResponse.json(supplier);
  } catch (error) {
    console.error('SCM Suppliers PUT error:', error);
    return NextResponse.json({ error: 'Failed to update supplier' }, { status: 500 });
  }
}

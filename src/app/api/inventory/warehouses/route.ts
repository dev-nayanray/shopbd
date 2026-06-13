import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const isActive = searchParams.get('isActive');
    const sort = searchParams.get('sort') || 'createdAt';
    const order = searchParams.get('order') || 'desc';

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { code: { contains: search } },
        { city: { contains: search } },
      ];
    }
    if (isActive !== null && isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = { [sort]: order };

    const [warehouses, total] = await Promise.all([
      db.warehouse.findMany({
        where,
        include: {
          _count: { select: { products: true, inventoryLogs: true } },
        },
        orderBy,
        skip,
        take: limit,
      }),
      db.warehouse.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: warehouses,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching warehouses:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch warehouses' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, code, address, city, state, phone, email, manager, isActive } = body;

    if (!name || !code || !address || !city || !state) {
      return NextResponse.json(
        { success: false, error: 'name, code, address, city, and state are required' },
        { status: 400 }
      );
    }

    // Check unique code
    const existing = await db.warehouse.findUnique({ where: { code } });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Warehouse code already exists' },
        { status: 400 }
      );
    }

    const warehouse = await db.warehouse.create({
      data: {
        name,
        code,
        address,
        city,
        state,
        phone: phone || null,
        email: email || null,
        manager: manager || null,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json(
      { success: true, data: warehouse, message: 'Warehouse created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating warehouse:', error);
    return NextResponse.json({ success: false, error: 'Failed to create warehouse' }, { status: 500 });
  }
}

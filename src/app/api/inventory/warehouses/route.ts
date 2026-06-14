import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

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
          products: {
            select: { stock: true },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      db.warehouse.count({ where }),
    ]);

    const enrichedWarehouses = warehouses.map((wh) => ({
      ...wh,
      currentStock: wh.products.reduce((sum, p) => sum + p.stock, 0),
      products: undefined,
    }));

    return NextResponse.json({
      success: true,
      data: enrichedWarehouses,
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
    const { name, code, address, city, state, phone, email, manager, capacity, isActive } = body;

    if (!name || !code) {
      return NextResponse.json(
        { success: false, error: 'name and code are required' },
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
        address: address || '',
        city: city || '',
        state: state || '',
        phone: phone || null,
        email: email || null,
        manager: manager || null,
        capacity: capacity || 10000,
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

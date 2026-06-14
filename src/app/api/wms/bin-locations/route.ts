import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const warehouseId = searchParams.get('warehouseId');
    const zone = searchParams.get('zone');
    const isActive = searchParams.get('isActive');

    const where: Record<string, unknown> = {};
    if (warehouseId) where.warehouseId = warehouseId;
    if (zone) where.zone = zone;
    if (isActive !== null && isActive !== undefined) where.isActive = isActive === 'true';

    const skip = (page - 1) * limit;

    const [bins, total] = await Promise.all([
      db.binLocation.findMany({
        where,
        orderBy: [{ zone: 'asc' }, { code: 'asc' }],
        skip,
        take: limit,
      }),
      db.binLocation.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: bins,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching bin locations:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch bin locations' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { warehouseId, code, zone, aisle, rack, shelf, capacity } = body;

    if (!warehouseId || !code) {
      return NextResponse.json(
        { success: false, error: 'warehouseId and code are required' },
        { status: 400 }
      );
    }

    // Check for duplicate code within warehouse
    const existing = await db.binLocation.findFirst({
      where: { warehouseId, code },
    });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Bin code already exists in this warehouse' },
        { status: 400 }
      );
    }

    const bin = await db.binLocation.create({
      data: {
        warehouseId,
        code,
        zone: zone || null,
        aisle: aisle || null,
        rack: rack || null,
        shelf: shelf || null,
        capacity: capacity || 0,
        currentQty: 0,
        isActive: true,
      },
    });

    return NextResponse.json(
      { success: true, data: bin, message: 'Bin location created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating bin location:', error);
    return NextResponse.json({ success: false, error: 'Failed to create bin location' }, { status: 500 });
  }
}

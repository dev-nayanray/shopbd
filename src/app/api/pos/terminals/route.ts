import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status');
    const deviceType = searchParams.get('deviceType');

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { location: { contains: search } },
      ];
    }
    if (status) where.status = status;
    if (deviceType) where.deviceType = deviceType;

    const skip = (page - 1) * limit;

    const [terminals, total] = await Promise.all([
      db.posTerminal.findMany({
        where,
        include: {
          _count: { select: { sessions: true } },
          sessions: {
            where: { status: 'open' },
            take: 1,
            orderBy: { openedAt: 'desc' },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      db.posTerminal.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: terminals,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching POS terminals:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch terminals' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, location, deviceType, storeId, tenantId } = body;

    if (!name) {
      return NextResponse.json(
        { success: false, error: 'Terminal name is required' },
        { status: 400 }
      );
    }

    const terminal = await db.posTerminal.create({
      data: {
        name,
        location: location || null,
        deviceType: deviceType || 'web',
        storeId: storeId || null,
        tenantId: tenantId || null,
        status: 'active',
      },
    });

    return NextResponse.json(
      { success: true, data: terminal, message: 'Terminal created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating POS terminal:', error);
    return NextResponse.json({ success: false, error: 'Failed to create terminal' }, { status: 500 });
  }
}

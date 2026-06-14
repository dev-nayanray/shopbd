import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const status = searchParams.get('status');
    const warehouseId = searchParams.get('warehouseId');
    const assignedTo = searchParams.get('assignedTo');

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (warehouseId) where.warehouseId = warehouseId;
    if (assignedTo) where.assignedTo = assignedTo;

    const skip = (page - 1) * limit;

    const [pickLists, total] = await Promise.all([
      db.pickList.findMany({
        where,
        include: {
          items: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      db.pickList.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: pickLists,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching pick lists:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch pick lists' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { warehouseId, orderId, assignedTo, priority, items, tenantId } = body;

    if (!warehouseId || !items || items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'warehouseId and items are required' },
        { status: 400 }
      );
    }

    const pickList = await db.pickList.create({
      data: {
        warehouseId,
        orderId: orderId || null,
        assignedTo: assignedTo || null,
        priority: priority || 'normal',
        tenantId: tenantId || null,
        status: 'pending',
        items: {
          create: items.map((item: { productId: string; binLocationId?: string; quantity: number }) => ({
            productId: item.productId,
            binLocationId: item.binLocationId || null,
            quantity: item.quantity,
            pickedQty: 0,
            status: 'pending',
          })),
        },
      },
      include: { items: true },
    });

    return NextResponse.json(
      { success: true, data: pickList, message: 'Pick list created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating pick list:', error);
    return NextResponse.json({ success: false, error: 'Failed to create pick list' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { pickListId, itemId, status, pickedQty, assignedTo } = body;

    if (!pickListId) {
      return NextResponse.json(
        { success: false, error: 'pickListId is required' },
        { status: 400 }
      );
    }

    const pickList = await db.pickList.findUnique({
      where: { id: pickListId },
      include: { items: true },
    });

    if (!pickList) {
      return NextResponse.json({ success: false, error: 'Pick list not found' }, { status: 404 });
    }

    // Update individual item status
    if (itemId) {
      const itemUpdateData: Record<string, unknown> = {};
      if (status) itemUpdateData.status = status;
      if (pickedQty !== undefined) itemUpdateData.pickedQty = pickedQty;

      await db.pickListItem.update({
        where: { id: itemId },
        data: itemUpdateData,
      });

      // Check if all items are completed
      const updatedItems = await db.pickListItem.findMany({
        where: { pickListId },
      });
      const allPicked = updatedItems.every((i) => i.status === 'picked');
      const anySkipped = updatedItems.some((i) => i.status === 'skipped');

      if (allPicked || anySkipped) {
        await db.pickList.update({
          where: { id: pickListId },
          data: { status: 'completed' },
        });
      } else if (updatedItems.some((i) => i.status === 'picked')) {
        await db.pickList.update({
          where: { id: pickListId },
          data: { status: 'in_progress' },
        });
      }
    } else {
      // Update pick list level
      const updateData: Record<string, unknown> = {};
      if (status) updateData.status = status;
      if (assignedTo) updateData.assignedTo = assignedTo;
      await db.pickList.update({
        where: { id: pickListId },
        data: updateData,
      });
    }

    const updatedPickList = await db.pickList.findUnique({
      where: { id: pickListId },
      include: { items: true },
    });

    return NextResponse.json({
      success: true,
      data: updatedPickList,
      message: 'Pick list updated successfully',
    });
  } catch (error) {
    console.error('Error updating pick list:', error);
    return NextResponse.json({ success: false, error: 'Failed to update pick list' }, { status: 500 });
  }
}

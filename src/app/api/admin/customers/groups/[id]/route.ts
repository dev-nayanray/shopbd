import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, description, discount, color, autoRule, isActive } = body;

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (discount !== undefined) updateData.discount = discount;
    if (color !== undefined) updateData.color = color;
    if (autoRule !== undefined) updateData.autoRule = JSON.stringify(autoRule);
    if (isActive !== undefined) updateData.isActive = isActive;

    const group = await db.customerGroup.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ group });
  } catch (error) {
    console.error('Error updating customer group:', error);
    return NextResponse.json({ error: 'Failed to update group' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await db.customerGroup.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting customer group:', error);
    return NextResponse.json({ error: 'Failed to delete group' }, { status: 500 });
  }
}

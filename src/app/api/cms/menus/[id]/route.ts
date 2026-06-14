import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const menu = await db.menu.findUnique({
      where: { id },
      include: {
        items: {
          where: { parentId: null },
          include: { children: { orderBy: { sortOrder: 'asc' } } },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });
    if (!menu) {
      return NextResponse.json({ success: false, error: 'Menu not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: menu });
  } catch (error) {
    console.error('Error fetching menu:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch menu' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, location, isActive, items } = body;

    const data: Record<string, unknown> = {};
    if (name !== undefined) data.name = name;
    if (location !== undefined) data.location = location;
    if (isActive !== undefined) data.isActive = isActive;

    // If items are provided, replace them
    if (items && Array.isArray(items)) {
      // Delete all existing items (cascade will handle children)
      await db.menuItem.deleteMany({ where: { menuId: id } });

      // Create parent items first, then children (to properly set menuId + parentId)
      for (let index = 0; index < items.length; index++) {
        const item = items[index] as Record<string, unknown>;
        const parentItem = await db.menuItem.create({
          data: {
            menuId: id,
            label: item.label as string,
            url: (item.url as string) || null,
            target: (item.target as string) || '_self',
            icon: (item.icon as string) || null,
            sortOrder: (item.sortOrder as number) ?? index,
            isActive: item.isActive !== undefined ? (item.isActive as boolean) : true,
          },
        });

        // Create children with menuId and parentId
        if (item.children && Array.isArray(item.children)) {
          const childrenData = (item.children as Record<string, unknown>[]).map(
            (child: Record<string, unknown>, childIndex: number) => ({
              menuId: id,
              parentId: parentItem.id,
              label: child.label as string,
              url: (child.url as string) || null,
              target: (child.target as string) || '_self',
              icon: (child.icon as string) || null,
              sortOrder: (child.sortOrder as number) ?? childIndex,
              isActive: child.isActive !== undefined ? (child.isActive as boolean) : true,
            })
          );
          await db.menuItem.createMany({ data: childrenData });
        }
      }
    }

    const menu = await db.menu.findUnique({
      where: { id },
      include: {
        items: {
          where: { parentId: null },
          include: { children: { orderBy: { sortOrder: 'asc' } } },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    return NextResponse.json({ success: true, data: menu, message: 'Menu updated' });
  } catch (error) {
    console.error('Error updating menu:', error);
    return NextResponse.json({ success: false, error: 'Failed to update menu' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await db.menu.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Menu deleted successfully' });
  } catch (error) {
    console.error('Error deleting menu:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete menu' }, { status: 500 });
  }
}

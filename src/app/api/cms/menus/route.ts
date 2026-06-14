import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const location = searchParams.get('location') || '';
    const isActive = searchParams.get('isActive');
    const sort = searchParams.get('sort') || 'createdAt';
    const order = searchParams.get('order') || 'desc';

    const where: Record<string, unknown> = {};
    if (search) where.name = { contains: search };
    if (location) where.location = location;
    if (isActive !== null && isActive !== undefined) where.isActive = isActive === 'true';

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = { [sort]: order };

    const [menus, total] = await Promise.all([
      db.menu.findMany({
        where,
        include: {
          items: {
            where: { parentId: null },
            include: { children: { orderBy: { sortOrder: 'asc' } } },
            orderBy: { sortOrder: 'asc' },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      db.menu.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: menus,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching menus:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch menus' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, location, isActive, items } = body;

    if (!name) {
      return NextResponse.json(
        { success: false, error: 'name is required' },
        { status: 400 }
      );
    }

    // Create menu first
    const menu = await db.menu.create({
      data: {
        name,
        location: location || 'header',
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    // Create items with proper menuId + parentId handling
    if (items && Array.isArray(items)) {
      for (let index = 0; index < items.length; index++) {
        const item = items[index] as Record<string, unknown>;
        const parentItem = await db.menuItem.create({
          data: {
            menuId: menu.id,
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
              menuId: menu.id,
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

    // Return the menu with items
    const result = await db.menu.findUnique({
      where: { id: menu.id },
      include: {
        items: {
          where: { parentId: null },
          include: { children: { orderBy: { sortOrder: 'asc' } } },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    return NextResponse.json(
      { success: true, data: result, message: 'Menu created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating menu:', error);
    return NextResponse.json({ success: false, error: 'Failed to create menu' }, { status: 500 });
  }
}

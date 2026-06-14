import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const position = searchParams.get('position') || '';
    const isActive = searchParams.get('isActive');
    const sort = searchParams.get('sort') || 'createdAt';
    const order = searchParams.get('order') || 'desc';

    const where: Record<string, unknown> = {};
    if (search) where.name = { contains: search };
    if (position) where.position = position;
    if (isActive !== null && isActive !== undefined) where.isActive = isActive === 'true';

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = { [sort]: order };

    const [sliders, total] = await Promise.all([
      db.slider.findMany({
        where,
        include: { items: { orderBy: { sortOrder: 'asc' } } },
        orderBy,
        skip,
        take: limit,
      }),
      db.slider.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: sliders,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching sliders:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch sliders' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, position, isActive, autoPlay, interval, items } = body;

    if (!name) {
      return NextResponse.json(
        { success: false, error: 'name is required' },
        { status: 400 }
      );
    }

    const slider = await db.slider.create({
      data: {
        name,
        position: position || 'home_hero',
        isActive: isActive !== undefined ? isActive : true,
        autoPlay: autoPlay !== undefined ? autoPlay : true,
        interval: interval || 5000,
        items: items
          ? {
              create: items.map((item: Record<string, unknown>, index: number) => ({
                image: item.image as string,
                title: (item.title as string) || null,
                subtitle: (item.subtitle as string) || null,
                link: (item.link as string) || null,
                altText: (item.altText as string) || null,
                sortOrder: (item.sortOrder as number) || index,
                isActive: item.isActive !== undefined ? (item.isActive as boolean) : true,
                target: (item.target as string) || '_self',
              })),
            }
          : undefined,
      },
      include: { items: true },
    });

    return NextResponse.json(
      { success: true, data: slider, message: 'Slider created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating slider:', error);
    return NextResponse.json({ success: false, error: 'Failed to create slider' }, { status: 500 });
  }
}

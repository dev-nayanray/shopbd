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
    const sort = searchParams.get('sort') || 'sortOrder';
    const order = searchParams.get('order') || 'asc';

    const where: Record<string, unknown> = {};
    if (search) where.title = { contains: search };
    if (position) where.position = position;
    if (isActive !== null && isActive !== undefined) where.isActive = isActive === 'true';

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = { [sort]: order };

    const [banners, total] = await Promise.all([
      db.banner.findMany({ where, orderBy, skip, take: limit }),
      db.banner.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: banners,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching banners:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch banners' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, image, link, altText, position, startDate, endDate, isActive, sortOrder, target } = body;

    if (!title || !image) {
      return NextResponse.json(
        { success: false, error: 'title and image are required' },
        { status: 400 }
      );
    }

    const banner = await db.banner.create({
      data: {
        title,
        image,
        link: link || null,
        altText: altText || null,
        position: position || 'home_top',
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        isActive: isActive !== undefined ? isActive : true,
        sortOrder: sortOrder || 0,
        target: target || '_self',
      },
    });

    return NextResponse.json(
      { success: true, data: banner, message: 'Banner created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating banner:', error);
    return NextResponse.json({ success: false, error: 'Failed to create banner' }, { status: 500 });
  }
}

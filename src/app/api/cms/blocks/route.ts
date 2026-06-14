import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const type = searchParams.get('type') || '';
    const isActive = searchParams.get('isActive');
    const sort = searchParams.get('sort') || 'createdAt';
    const order = searchParams.get('order') || 'desc';

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { identifier: { contains: search } },
      ];
    }
    if (type) where.type = type;
    if (isActive !== null && isActive !== undefined) where.isActive = isActive === 'true';

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = { [sort]: order };

    const [blocks, total] = await Promise.all([
      db.cmsBlock.findMany({ where, orderBy, skip, take: limit }),
      db.cmsBlock.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: blocks,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching CMS blocks:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch blocks' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, identifier, content, type, isActive } = body;

    if (!name || !identifier || !content) {
      return NextResponse.json(
        { success: false, error: 'name, identifier, and content are required' },
        { status: 400 }
      );
    }

    const existing = await db.cmsBlock.findUnique({ where: { identifier } });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Block identifier already exists' },
        { status: 400 }
      );
    }

    const block = await db.cmsBlock.create({
      data: {
        name,
        identifier,
        content,
        type: type || 'html',
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json(
      { success: true, data: block, message: 'Block created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating CMS block:', error);
    return NextResponse.json({ success: false, error: 'Failed to create block' }, { status: 500 });
  }
}

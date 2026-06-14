import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const isActive = searchParams.get('isActive');
    const showInMenu = searchParams.get('showInMenu');
    const sort = searchParams.get('sort') || 'sortOrder';
    const order = searchParams.get('order') || 'asc';

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { slug: { contains: search } },
      ];
    }
    if (isActive !== null && isActive !== undefined) where.isActive = isActive === 'true';
    if (showInMenu !== null && showInMenu !== undefined) where.showInMenu = showInMenu === 'true';

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = { [sort]: order };

    const [pages, total] = await Promise.all([
      db.cmsPage.findMany({ where, orderBy, skip, take: limit }),
      db.cmsPage.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: pages,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching CMS pages:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch pages' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, slug, content, template, metaTitle, metaDescription, canonicalUrl, ogTitle, ogDescription, ogImage, isActive, showInMenu, sortOrder } = body;

    if (!title || !slug || !content) {
      return NextResponse.json(
        { success: false, error: 'title, slug, and content are required' },
        { status: 400 }
      );
    }

    // Check unique slug
    const existing = await db.cmsPage.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Page slug already exists' },
        { status: 400 }
      );
    }

    const page = await db.cmsPage.create({
      data: {
        title,
        slug,
        content,
        template: template || 'default',
        metaTitle: metaTitle || null,
        metaDescription: metaDescription || null,
        canonicalUrl: canonicalUrl || null,
        ogTitle: ogTitle || null,
        ogDescription: ogDescription || null,
        ogImage: ogImage || null,
        isActive: isActive !== undefined ? isActive : true,
        showInMenu: showInMenu !== undefined ? showInMenu : false,
        sortOrder: sortOrder || 0,
      },
    });

    return NextResponse.json(
      { success: true, data: page, message: 'Page created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating CMS page:', error);
    return NextResponse.json({ success: false, error: 'Failed to create page' }, { status: 500 });
  }
}

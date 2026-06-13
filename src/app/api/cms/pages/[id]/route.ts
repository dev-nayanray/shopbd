import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const page = await db.cmsPage.findUnique({ where: { id } });
    if (!page) {
      return NextResponse.json({ success: false, error: 'Page not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: page });
  } catch (error) {
    console.error('Error fetching CMS page:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch page' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const allowedFields = [
      'title', 'content', 'template', 'metaTitle', 'metaDescription',
      'canonicalUrl', 'ogTitle', 'ogDescription', 'ogImage', 'isActive', 'showInMenu', 'sortOrder',
    ];
    const data: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) data[field] = body[field];
    }

    if (body.slug) {
      const existing = await db.cmsPage.findFirst({ where: { slug: body.slug, NOT: { id } } });
      if (existing) {
        return NextResponse.json({ success: false, error: 'Slug already in use' }, { status: 400 });
      }
      data.slug = body.slug;
    }

    const page = await db.cmsPage.update({ where: { id }, data });
    return NextResponse.json({ success: true, data: page, message: 'Page updated' });
  } catch (error) {
    console.error('Error updating CMS page:', error);
    return NextResponse.json({ success: false, error: 'Failed to update page' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await db.cmsPage.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Page deleted successfully' });
  } catch (error) {
    console.error('Error deleting CMS page:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete page' }, { status: 500 });
  }
}

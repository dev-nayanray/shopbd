import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const theme = await db.theme.findUnique({ where: { id } });
    if (!theme) {
      return NextResponse.json({ success: false, error: 'Theme not found' }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      data: { ...theme, config: parseJsonField(theme.config, {}), sections: parseJsonField(theme.sections, []) },
    });
  } catch (error) {
    console.error('Error fetching theme:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch theme' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await db.theme.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Theme not found' }, { status: 404 });
    }

    const allowedFields = ['name', 'slug', 'description', 'preview', 'version', 'author', 'category', 'price', 'isActive'];
    const data: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) data[field] = body[field];
    }
    if (body.config) data.config = JSON.stringify(body.config);
    if (body.sections) data.sections = JSON.stringify(body.sections);

    const theme = await db.theme.update({ where: { id }, data });
    return NextResponse.json({ success: true, data: theme });
  } catch (error) {
    console.error('Error updating theme:', error);
    return NextResponse.json({ success: false, error: 'Failed to update theme' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const existing = await db.theme.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Theme not found' }, { status: 404 });
    }

    await db.theme.update({ where: { id }, data: { isActive: false } });
    return NextResponse.json({ success: true, data: { message: 'Theme deactivated' } });
  } catch (error) {
    console.error('Error deleting theme:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete theme' }, { status: 500 });
  }
}

import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const block = await db.cmsBlock.findUnique({ where: { id } });
    if (!block) {
      return NextResponse.json({ success: false, error: 'Block not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: block });
  } catch (error) {
    console.error('Error fetching CMS block:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch block' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const allowedFields = ['name', 'content', 'type', 'isActive'];
    const data: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) data[field] = body[field];
    }

    if (body.identifier) {
      const existing = await db.cmsBlock.findFirst({ where: { identifier: body.identifier, NOT: { id } } });
      if (existing) {
        return NextResponse.json({ success: false, error: 'Identifier already in use' }, { status: 400 });
      }
      data.identifier = body.identifier;
    }

    const block = await db.cmsBlock.update({ where: { id }, data });
    return NextResponse.json({ success: true, data: block, message: 'Block updated' });
  } catch (error) {
    console.error('Error updating CMS block:', error);
    return NextResponse.json({ success: false, error: 'Failed to update block' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await db.cmsBlock.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Block deleted successfully' });
  } catch (error) {
    console.error('Error deleting CMS block:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete block' }, { status: 500 });
  }
}

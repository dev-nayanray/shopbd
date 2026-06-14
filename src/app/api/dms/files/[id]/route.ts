import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const file = await db.dmsFile.findUnique({
      where: { id },
      include: {
        folder: true,
        versions: { orderBy: { version: 'desc' } },
        approvals: { orderBy: { createdAt: 'desc' } },
      },
    });

    if (!file) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    return NextResponse.json(file);
  } catch (error) {
    console.error('[DMS_FILE_GET]', error);
    return NextResponse.json({ error: 'Failed to fetch file' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { name, tags, metadata, isLocked, lockedBy, folderId } = body;

    const file = await db.dmsFile.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(tags !== undefined && { tags }),
        ...(metadata !== undefined && { metadata }),
        ...(isLocked !== undefined && { isLocked }),
        ...(lockedBy !== undefined && { lockedBy }),
        ...(folderId !== undefined && { folderId }),
      },
    });

    return NextResponse.json(file);
  } catch (error) {
    console.error('[DMS_FILE_PUT]', error);
    return NextResponse.json({ error: 'Failed to update file' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await db.dmsFile.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[DMS_FILE_DELETE]', error);
    return NextResponse.json({ error: 'Failed to delete file' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const parentId = url.searchParams.get('parentId');

    const where: Record<string, unknown> = {};
    if (parentId === 'null' || parentId === '') {
      where.parentId = null;
    } else if (parentId) {
      where.parentId = parentId;
    }

    const folders = await db.dmsFolder.findMany({
      where,
      include: {
        _count: { select: { files: true } },
      },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(folders);
  } catch (error) {
    console.error('[DMS_FOLDERS_GET]', error);
    return NextResponse.json({ error: 'Failed to fetch folders' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, parentId, path, createdBy } = body;

    if (!name) {
      return NextResponse.json({ error: 'Folder name is required' }, { status: 400 });
    }

    const folder = await db.dmsFolder.create({
      data: {
        name,
        parentId: parentId || null,
        path: path || `/${name}`,
        createdBy,
      },
    });

    return NextResponse.json(folder, { status: 201 });
  } catch (error) {
    console.error('[DMS_FOLDERS_POST]', error);
    return NextResponse.json({ error: 'Failed to create folder' }, { status: 500 });
  }
}

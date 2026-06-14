import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const folderId = url.searchParams.get('folderId');
    const search = url.searchParams.get('search');
    const mimeType = url.searchParams.get('mimeType');
    const limit = parseInt(url.searchParams.get('limit') || '50');
    const offset = parseInt(url.searchParams.get('offset') || '0');

    const where: Record<string, unknown> = {};
    if (folderId) where.folderId = folderId;
    if (mimeType) where.mimeType = { contains: mimeType };
    if (search) where.name = { contains: search };

    const [files, total] = await Promise.all([
      db.dmsFile.findMany({
        where,
        include: {
          folder: { select: { name: true, path: true } },
          _count: { select: { versions: true, approvals: true } },
        },
        orderBy: { updatedAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      db.dmsFile.count({ where }),
    ]);

    return NextResponse.json({ files, total });
  } catch (error) {
    console.error('[DMS_FILES_GET]', error);
    return NextResponse.json({ error: 'Failed to fetch files' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, originalName, mimeType, size, path, folderId, tags, metadata, checksum } = body;

    if (!name || !mimeType) {
      return NextResponse.json({ error: 'Name and mimeType are required' }, { status: 400 });
    }

    const file = await db.dmsFile.create({
      data: {
        name,
        originalName: originalName || name,
        mimeType,
        size: size || 0,
        path: path || '',
        folderId,
        tags,
        metadata,
        checksum,
      },
    });

    return NextResponse.json(file, { status: 201 });
  } catch (error) {
    console.error('[DMS_FILES_POST]', error);
    return NextResponse.json({ error: 'Failed to create file' }, { status: 500 });
  }
}

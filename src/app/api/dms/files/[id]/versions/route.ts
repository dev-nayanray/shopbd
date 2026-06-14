import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: fileId } = await params;
    const versions = await db.dmsFileVersion.findMany({
      where: { fileId },
      orderBy: { version: 'desc' },
    });

    return NextResponse.json(versions);
  } catch (error) {
    console.error('[DMS_FILE_VERSIONS_GET]', error);
    return NextResponse.json({ error: 'Failed to fetch versions' }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: fileId } = await params;
    const body = await req.json();
    const { path, size, checksum, uploadedBy, changeNote } = body;

    const currentFile = await db.dmsFile.findUnique({
      where: { id: fileId },
      select: { version: true },
    });

    if (!currentFile) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    const newVersion = currentFile.version + 1;

    const version = await db.dmsFileVersion.create({
      data: {
        fileId,
        version: newVersion,
        path: path || '',
        size: size || 0,
        checksum,
        uploadedBy,
        changeNote,
      },
    });

    await db.dmsFile.update({
      where: { id: fileId },
      data: { version: newVersion },
    });

    return NextResponse.json(version, { status: 201 });
  } catch (error) {
    console.error('[DMS_FILE_VERSIONS_POST]', error);
    return NextResponse.json({ error: 'Failed to create version' }, { status: 500 });
  }
}

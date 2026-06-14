import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const tenantId = searchParams.get('tenantId');
    const isActive = searchParams.get('isActive');

    const where: Record<string, unknown> = {};
    if (tenantId) where.tenantId = tenantId;
    if (isActive !== null) where.isActive = isActive === 'true';

    const installations = await db.marketplaceInstallation.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ installations });
  } catch (error) {
    console.error('Platform Marketplace Installations GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch installations' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { extensionId, tenantId, config, installedBy } = body;

    if (!extensionId) {
      return NextResponse.json({ error: 'extensionId is required' }, { status: 400 });
    }

    const extension = await db.marketplaceExtension.findUnique({ where: { id: extensionId } });
    if (!extension) {
      return NextResponse.json({ error: 'Extension not found' }, { status: 404 });
    }

    const installation = await db.marketplaceInstallation.create({
      data: {
        extensionId,
        tenantId,
        config: config ? (typeof config === 'string' ? config : JSON.stringify(config)) : null,
        isActive: true,
        installedBy,
      },
    });

    // Increment install count
    await db.marketplaceExtension.update({
      where: { id: extensionId },
      data: { installCount: { increment: 1 } },
    });

    return NextResponse.json({ installation }, { status: 201 });
  } catch (error) {
    console.error('Platform Marketplace Install POST error:', error);
    return NextResponse.json({ error: 'Failed to install extension' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Installation id is required' }, { status: 400 });
    }

    const installation = await db.marketplaceInstallation.findUnique({ where: { id } });
    if (!installation) {
      return NextResponse.json({ error: 'Installation not found' }, { status: 404 });
    }

    await db.marketplaceInstallation.delete({ where: { id } });

    // Decrement install count
    await db.marketplaceExtension.update({
      where: { id: installation.extensionId },
      data: { installCount: { decrement: 1 } },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Platform Marketplace Uninstall error:', error);
    return NextResponse.json({ error: 'Failed to uninstall extension' }, { status: 500 });
  }
}

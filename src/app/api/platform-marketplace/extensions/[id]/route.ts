import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const extension = await db.marketplaceExtension.findUnique({
      where: { id },
      include: { reviews: true },
    });

    if (!extension) {
      return NextResponse.json({ error: 'Extension not found' }, { status: 404 });
    }

    return NextResponse.json({ extension });
  } catch (error) {
    console.error('Platform Marketplace Extension GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch extension' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const existing = await db.marketplaceExtension.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Extension not found' }, { status: 404 });
    }

    const extension = await db.marketplaceExtension.update({
      where: { id },
      data: {
        name: body.name,
        description: body.description,
        shortDescription: body.shortDescription,
        category: body.category,
        version: body.version,
        price: body.price,
        pricingModel: body.pricingModel,
        icon: body.icon,
        documentation: body.documentation,
        config: body.config ? (typeof body.config === 'string' ? body.config : JSON.stringify(body.config)) : undefined,
        permissions: body.permissions ? (typeof body.permissions === 'string' ? body.permissions : JSON.stringify(body.permissions)) : undefined,
        status: body.status,
        featured: body.featured,
      },
    });

    return NextResponse.json({ extension });
  } catch (error) {
    console.error('Platform Marketplace Extension PUT error:', error);
    return NextResponse.json({ error: 'Failed to update extension' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const supplierId = searchParams.get('supplierId');
    const productId = searchParams.get('productId');

    const where: Record<string, unknown> = {};
    if (supplierId) where.supplierId = supplierId;
    if (productId) where.productId = productId;

    const products = await db.supplierProduct.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ products });
  } catch (error) {
    console.error('SCM SupplierProducts GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch supplier products' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const product = await db.supplierProduct.create({
      data: {
        supplierId: body.supplierId,
        productId: body.productId,
        supplierSku: body.supplierSku,
        costPrice: body.costPrice,
        minOrderQty: body.minOrderQty ?? 1,
        leadTimeDays: body.leadTimeDays,
        isPreferred: body.isPreferred ?? false,
      },
    });
    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error('SCM SupplierProducts POST error:', error);
    return NextResponse.json({ error: 'Failed to create supplier product' }, { status: 500 });
  }
}

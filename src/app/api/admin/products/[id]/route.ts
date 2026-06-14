import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Delete related records first
    await db.cartItem.deleteMany({ where: { product: { id } } });
    await db.wishlistItem.deleteMany({ where: { product: { id } } });
    await db.review.deleteMany({ where: { product: { id } } });
    await db.inventoryLog.deleteMany({ where: { product: { id } } });
    await db.stockAdjustment.deleteMany({ where: { product: { id } } });
    await db.productVariation.deleteMany({ where: { productId: id } });
    await db.productAttribute.deleteMany({ where: { productId: id } });
    await db.flashDeal.deleteMany({ where: { productId: id } });

    const product = await db.product.delete({ where: { id } });

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = await db.product.findUnique({
      where: { id },
      include: {
        category: true,
        brand: true,
        variations: true,
        attributes: true,
        _count: { select: { reviews: true, orderItems: true } },
      },
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({ product });
  } catch (error) {
    console.error('Error fetching product:', error);
    return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 });
  }
}

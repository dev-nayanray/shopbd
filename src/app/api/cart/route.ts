import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    const cartItems = await db.cartItem.findMany({
      where: { userId },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            price: true,
            comparePrice: true,
            mainImage: true,
            images: true,
            stock: true,
            isActive: true,
            shortDesc: true,
            category: { select: { id: true, name: true, slug: true } },
          },
        },
        variation: {
          select: {
            id: true,
            sku: true,
            price: true,
            comparePrice: true,
            stock: true,
            attributes: true,
            image: true,
            isActive: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Parse JSON fields
    const parsedItems = cartItems.map((item) => ({
      ...item,
      product: {
        ...item.product,
        images: parseJsonField(item.product.images, []),
      },
      variation: item.variation
        ? { ...item.variation, attributes: parseJsonField(item.variation.attributes, {}) }
        : null,
    }));

    const subtotal = parsedItems.reduce((sum, item) => {
      const price = item.variation ? item.variation.price : item.product.price;
      return sum + price * item.quantity;
    }, 0);

    const totalItems = parsedItems.reduce((sum, item) => sum + item.quantity, 0);

    return NextResponse.json({
      items: parsedItems,
      summary: { subtotal, totalItems, itemCount: parsedItems.length },
    });
  } catch (error) {
    console.error('Error fetching cart:', error);
    return NextResponse.json({ error: 'Failed to fetch cart' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, productId, variationId, quantity = 1, action } = body;

    if (!userId || !productId) {
      return NextResponse.json({ error: 'userId and productId are required' }, { status: 400 });
    }

    // Handle quantity update action
    if (action === 'update') {
      const cartItemId = body.cartItemId;
      if (!cartItemId) {
        return NextResponse.json({ error: 'cartItemId is required for update' }, { status: 400 });
      }
      
      if (quantity <= 0) {
        await db.cartItem.delete({ where: { id: cartItemId } });
      } else {
        await db.cartItem.update({
          where: { id: cartItemId },
          data: { quantity },
        });
      }

      // Return updated cart
      const cartItems = await db.cartItem.findMany({
        where: { userId },
        include: {
          product: {
            select: {
              id: true, name: true, slug: true, price: true, comparePrice: true,
              mainImage: true, images: true, stock: true, isActive: true, shortDesc: true,
              category: { select: { id: true, name: true, slug: true } },
            },
          },
          variation: {
            select: {
              id: true, sku: true, price: true, comparePrice: true,
              stock: true, attributes: true, image: true, isActive: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      const parsedItems = cartItems.map((item) => ({
        ...item,
        product: { ...item.product, images: parseJsonField(item.product.images, []) },
        variation: item.variation
          ? { ...item.variation, attributes: parseJsonField(item.variation.attributes, {}) }
          : null,
      }));

      return NextResponse.json({ items: parsedItems });
    }

    // Check if product exists and is active
    const product = await db.product.findFirst({
      where: { id: productId, isActive: true },
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found or inactive' }, { status: 404 });
    }

    // Check if the same item already exists in cart
    const existingItem = await db.cartItem.findFirst({
      where: {
        userId,
        productId,
        variationId: variationId || null,
      },
    });

    if (existingItem) {
      // Update quantity
      await db.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
      });
    } else {
      // Create new cart item
      await db.cartItem.create({
        data: {
          userId,
          productId,
          variationId: variationId || null,
          quantity,
        },
      });
    }

    // Return updated cart
    const cartItems = await db.cartItem.findMany({
      where: { userId },
      include: {
        product: {
          select: {
            id: true, name: true, slug: true, price: true, comparePrice: true,
            mainImage: true, images: true, stock: true, isActive: true, shortDesc: true,
            category: { select: { id: true, name: true, slug: true } },
          },
        },
        variation: {
          select: {
            id: true, sku: true, price: true, comparePrice: true,
            stock: true, attributes: true, image: true, isActive: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const parsedItems = cartItems.map((item) => ({
      ...item,
      product: { ...item.product, images: parseJsonField(item.product.images, []) },
      variation: item.variation
        ? { ...item.variation, attributes: parseJsonField(item.variation.attributes, {}) }
        : null,
    }));

    return NextResponse.json({ items: parsedItems });
  } catch (error) {
    console.error('Error adding to cart:', error);
    return NextResponse.json({ error: 'Failed to add to cart' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const cartItemId = searchParams.get('cartItemId');

    if (!userId || !cartItemId) {
      return NextResponse.json({ error: 'userId and cartItemId are required' }, { status: 400 });
    }

    const cartItem = await db.cartItem.findFirst({
      where: { id: cartItemId, userId },
    });

    if (!cartItem) {
      return NextResponse.json({ error: 'Cart item not found' }, { status: 404 });
    }

    await db.cartItem.delete({ where: { id: cartItemId } });

    // Return updated cart
    const remainingItems = await db.cartItem.findMany({
      where: { userId },
      include: {
        product: {
          select: {
            id: true, name: true, slug: true, price: true, comparePrice: true,
            mainImage: true, images: true, stock: true, isActive: true, shortDesc: true,
            category: { select: { id: true, name: true, slug: true } },
          },
        },
        variation: {
          select: {
            id: true, sku: true, price: true, comparePrice: true,
            stock: true, attributes: true, image: true, isActive: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const parsedItems = remainingItems.map((item) => ({
      ...item,
      product: { ...item.product, images: parseJsonField(item.product.images, []) },
      variation: item.variation
        ? { ...item.variation, attributes: parseJsonField(item.variation.attributes, {}) }
        : null,
    }));

    return NextResponse.json({ items: parsedItems });
  } catch (error) {
    console.error('Error removing from cart:', error);
    return NextResponse.json({ error: 'Failed to remove from cart' }, { status: 500 });
  }
}

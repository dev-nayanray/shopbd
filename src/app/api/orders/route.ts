import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    const orders = await db.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: { select: { id: true, name: true, slug: true, mainImage: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ orders });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      userId,
      items,
      shippingAddress,
      billingAddress,
      paymentMethod,
      couponCode,
    } = body;

    if (!userId || !items || items.length === 0) {
      return NextResponse.json({ error: 'userId and items are required' }, { status: 400 });
    }

    // Fetch product details for items
    const productIds = items.map((item: { productId: string }) => item.productId);
    const products = await db.product.findMany({
      where: { id: { in: productIds } },
      include: { variations: true },
    });

    // Calculate subtotal
    let subtotal = 0;
    const orderItemsData: { productId: string; variationId: string | null; productName: string; productSku: string; productImage: string | null; quantity: number; unitPrice: number; totalPrice: number; attributes: string | null }[] = [];

    for (const item of items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) {
        return NextResponse.json({ error: `Product ${item.productId} not found` }, { status: 404 });
      }

      const variation = item.variationId
        ? product.variations.find((v) => v.id === item.variationId)
        : null;

      const unitPrice = variation ? variation.price : product.price;
      const totalPrice = unitPrice * item.quantity;
      subtotal += totalPrice;

      orderItemsData.push({
        productId: product.id,
        variationId: item.variationId || null,
        productName: product.name,
        productSku: variation ? variation.sku : product.sku,
        productImage: product.mainImage,
        quantity: item.quantity,
        unitPrice,
        totalPrice,
        attributes: variation ? variation.attributes : null,
      });
    }

    // Apply coupon
    let discountAmount = 0;
    let couponId: string | null = null;

    if (couponCode) {
      const coupon = await db.coupon.findFirst({
        where: {
          code: couponCode,
          isActive: true,
          startDate: { lte: new Date() },
          endDate: { gte: new Date() },
        },
      });

      if (coupon) {
        if (subtotal >= coupon.minOrderAmount) {
          if (coupon.type === 'percentage') {
            discountAmount = subtotal * (coupon.value / 100);
            if (coupon.maxDiscount) {
              discountAmount = Math.min(discountAmount, coupon.maxDiscount);
            }
          } else {
            discountAmount = coupon.value;
          }
          couponId = coupon.id;

          // Update coupon usage
          await db.coupon.update({
            where: { id: coupon.id },
            data: { usedCount: { increment: 1 } },
          });
        }
      }
    }

    // Calculate shipping cost
    let shippingCost = 80; // Standard
    if (subtotal >= 5000) shippingCost = 0; // Free shipping
    if (paymentMethod === 'express') shippingCost = 150;

    // Tax (0 for Bangladesh as tax inclusive)
    const taxAmount = 0;

    const totalAmount = subtotal - discountAmount + shippingCost + taxAmount;

    // Generate order number
    const orderCount = await db.order.count();
    const orderNumber = `ORD-2024-${String(orderCount + 1).padStart(3, '0')}`;

    // Create order
    const order = await db.order.create({
      data: {
        orderNumber,
        userId,
        status: 'pending',
        subtotal,
        discountAmount: Math.round(discountAmount),
        shippingCost,
        taxAmount,
        totalAmount: Math.round(totalAmount),
        currency: 'BDT',
        shippingMethod: shippingCost === 0 ? 'Free Shipping' : shippingCost === 150 ? 'Express Delivery' : 'Standard Delivery',
        paymentMethod: paymentMethod || 'cod',
        paymentStatus: paymentMethod === 'cod' ? 'pending' : 'pending',
        billingAddress: JSON.stringify(billingAddress || shippingAddress),
        shippingAddress: JSON.stringify(shippingAddress),
        couponId,
        couponCode,
        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: true,
      },
    });

    // Create initial status history
    await db.orderStatusHistory.create({
      data: {
        orderId: order.id,
        status: 'pending',
        comment: 'Order placed successfully',
        updatedBy: userId,
      },
    });

    // Clear cart items for this user
    await db.cartItem.deleteMany({ where: { userId } });

    return NextResponse.json({ order, message: 'Order created successfully' }, { status: 201 });
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}

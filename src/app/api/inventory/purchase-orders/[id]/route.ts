import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const purchaseOrder = await db.purchaseOrder.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: { select: { id: true, name: true, sku: true, mainImage: true, stock: true } },
          },
        },
      },
    });

    if (!purchaseOrder) {
      return NextResponse.json({ success: false, error: 'Purchase order not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: purchaseOrder });
  } catch (error) {
    console.error('Error fetching purchase order:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch purchase order' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, receivedItems, notes } = body;

    const po = await db.purchaseOrder.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!po) {
      return NextResponse.json({ success: false, error: 'Purchase order not found' }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {};
    if (notes) updateData.notes = notes;

    if (status) {
      const validStatuses = ['draft', 'sent', 'partially_received', 'received', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return NextResponse.json(
          { success: false, error: `Invalid status. Must be: ${validStatuses.join(', ')}` },
          { status: 400 }
        );
      }
      updateData.status = status;

      if (status === 'sent') updateData.orderedAt = new Date();
      if (status === 'received') updateData.receivedAt = new Date();
    }

    // Handle receiving items
    if (receivedItems && Array.isArray(receivedItems)) {
      for (const item of receivedItems) {
        const poItem = po.items.find((i) => i.id === item.itemId);
        if (!poItem) continue;

        const receivedQty = (poItem.receivedQty || 0) + (item.quantity || 0);

        await db.purchaseOrderItem.update({
          where: { id: item.itemId },
          data: { receivedQty },
        });

        // Update product stock
        const product = await db.product.findUnique({ where: { id: poItem.productId } });
        if (product) {
          const previousStock = product.stock;
          const newStock = previousStock + (item.quantity || 0);

          await Promise.all([
            db.product.update({
              where: { id: poItem.productId },
              data: { stock: newStock },
            }),
            db.inventoryLog.create({
              data: {
                productId: poItem.productId,
                type: 'purchase_order',
                quantity: item.quantity || 0,
                previousStock,
                newStock,
                reason: `Received from PO: ${po.poNumber}`,
                referenceId: po.id,
              },
            }),
          ]);
        }
      }

      // Check if all items are fully received
      const allItems = await db.purchaseOrderItem.findMany({
        where: { purchaseOrderId: id },
      });
      const allReceived = allItems.every((item) => item.receivedQty >= item.quantity);
      if (allReceived) {
        updateData.status = 'received';
        updateData.receivedAt = new Date();
      } else {
        updateData.status = 'partially_received';
      }
    }

    const updated = await db.purchaseOrder.update({
      where: { id },
      data: updateData,
      include: { items: { include: { product: { select: { id: true, name: true, sku: true } } } } },
    });

    return NextResponse.json({ success: true, data: updated, message: 'Purchase order updated' });
  } catch (error) {
    console.error('Error updating purchase order:', error);
    return NextResponse.json({ success: false, error: 'Failed to update purchase order' }, { status: 500 });
  }
}

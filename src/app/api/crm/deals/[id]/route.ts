import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();

    const deal = await db.crmDeal.update({
      where: { id },
      data: {
        ...(body.title !== undefined && { title: body.title }),
        ...(body.value !== undefined && { value: body.value }),
        ...(body.stage !== undefined && { stage: body.stage }),
        ...(body.probability !== undefined && { probability: body.probability }),
        ...(body.expectedCloseDate !== undefined && { expectedCloseDate: body.expectedCloseDate ? new Date(body.expectedCloseDate) : null }),
        ...(body.actualCloseDate !== undefined && { actualCloseDate: body.actualCloseDate ? new Date(body.actualCloseDate) : null }),
        ...(body.lostReason !== undefined && { lostReason: body.lostReason }),
        ...(body.ownerId !== undefined && { ownerId: body.ownerId }),
        ...(body.products !== undefined && { products: JSON.stringify(body.products) }),
      },
    });
    return NextResponse.json(deal);
  } catch (error) {
    console.error('CRM deal PUT error:', error);
    return NextResponse.json({ error: 'Failed to update deal' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await db.crmDeal.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('CRM deal DELETE error:', error);
    return NextResponse.json({ error: 'Failed to delete deal' }, { status: 500 });
  }
}

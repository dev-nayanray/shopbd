import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const contact = await db.crmContact.findUnique({
      where: { id },
      include: {
        notes: { orderBy: { createdAt: 'desc' } },
        activities: { orderBy: { createdAt: 'desc' }, take: 20 },
        deals: { orderBy: { createdAt: 'desc' } },
        tasks: { orderBy: { createdAt: 'desc' }, take: 20 },
        communications: { orderBy: { createdAt: 'desc' }, take: 20 },
      },
    });
    if (!contact) return NextResponse.json({ error: 'Contact not found' }, { status: 404 });
    return NextResponse.json(contact);
  } catch (error) {
    console.error('CRM contact GET by ID error:', error);
    return NextResponse.json({ error: 'Failed to fetch contact' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const contact = await db.crmContact.update({
      where: { id },
      data: {
        ...(body.firstName !== undefined && { firstName: body.firstName }),
        ...(body.lastName !== undefined && { lastName: body.lastName }),
        ...(body.email !== undefined && { email: body.email }),
        ...(body.phone !== undefined && { phone: body.phone }),
        ...(body.company !== undefined && { company: body.company }),
        ...(body.jobTitle !== undefined && { jobTitle: body.jobTitle }),
        ...(body.website !== undefined && { website: body.website }),
        ...(body.linkedin !== undefined && { linkedin: body.linkedin }),
        ...(body.source !== undefined && { source: body.source }),
        ...(body.industry !== undefined && { industry: body.industry }),
        ...(body.leadScore !== undefined && { leadScore: body.leadScore }),
        ...(body.lifecycleStage !== undefined && { lifecycleStage: body.lifecycleStage }),
        ...(body.status !== undefined && { status: body.status }),
        ...(body.type !== undefined && { type: body.type }),
        ...(body.ownerId !== undefined && { ownerId: body.ownerId }),
        ...(body.value !== undefined && { value: body.value }),
        ...(body.tags !== undefined && { tags: JSON.stringify(body.tags) }),
        ...(body.customFields !== undefined && { customFields: JSON.stringify(body.customFields) }),
        ...(body.lastContactedAt !== undefined && { lastContactedAt: new Date(body.lastContactedAt) }),
      },
    });
    return NextResponse.json(contact);
  } catch (error) {
    console.error('CRM contact PUT error:', error);
    return NextResponse.json({ error: 'Failed to update contact' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await db.crmContact.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('CRM contact DELETE error:', error);
    return NextResponse.json({ error: 'Failed to delete contact' }, { status: 500 });
  }
}

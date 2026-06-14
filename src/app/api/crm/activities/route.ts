import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const contactId = searchParams.get('contactId') || '';
    const type = searchParams.get('type') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (contactId) where.contactId = contactId;
    if (type) where.type = type;

    const [activities, total] = await Promise.all([
      db.crmActivity.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          contact: { select: { id: true, firstName: true, lastName: true } },
        },
      }),
      db.crmActivity.count({ where }),
    ]);

    return NextResponse.json({ activities, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    console.error('CRM activities GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch activities' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const activity = await db.crmActivity.create({
      data: {
        contactId: body.contactId,
        userId: body.userId || null,
        type: body.type,
        subject: body.subject,
        description: body.description || null,
        outcome: body.outcome || null,
      },
    });

    // Update lastContactedAt on the contact
    await db.crmContact.update({
      where: { id: body.contactId },
      data: { lastContactedAt: new Date() },
    });

    return NextResponse.json(activity, { status: 201 });
  } catch (error) {
    console.error('CRM activity POST error:', error);
    return NextResponse.json({ error: 'Failed to log activity' }, { status: 500 });
  }
}

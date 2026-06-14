import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const contactId = searchParams.get('contactId') || '';
    const channel = searchParams.get('channel') || '';
    const direction = searchParams.get('direction') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (contactId) where.contactId = contactId;
    if (channel) where.channel = channel;
    if (direction) where.direction = direction;

    const [communications, total] = await Promise.all([
      db.crmCommunication.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          contact: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
      }),
      db.crmCommunication.count({ where }),
    ]);

    return NextResponse.json({ communications, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    console.error('CRM communications GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch communications' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const communication = await db.crmCommunication.create({
      data: {
        contactId: body.contactId,
        channel: body.channel,
        direction: body.direction,
        subject: body.subject || null,
        content: body.content,
        status: body.status || 'sent',
        userId: body.userId || null,
      },
    });

    // Update lastContactedAt
    await db.crmContact.update({
      where: { id: body.contactId },
      data: { lastContactedAt: new Date() },
    });

    return NextResponse.json(communication, { status: 201 });
  } catch (error) {
    console.error('CRM communication POST error:', error);
    return NextResponse.json({ error: 'Failed to log communication' }, { status: 500 });
  }
}

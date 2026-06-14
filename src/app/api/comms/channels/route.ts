import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const type = url.searchParams.get('type');
    const search = url.searchParams.get('search');

    const where: Record<string, unknown> = {};
    if (type) where.type = type;
    if (search) where.name = { contains: search };

    const channels = await db.messageChannel.findMany({
      where,
      include: {
        members: true,
        _count: { select: { messages: true, members: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(channels);
  } catch (error) {
    console.error('[COMMS_CHANNELS_GET]', error);
    return NextResponse.json({ error: 'Failed to fetch channels' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, type, description, isPrivate, createdBy } = body;

    if (!name) {
      return NextResponse.json({ error: 'Channel name is required' }, { status: 400 });
    }

    const channel = await db.messageChannel.create({
      data: {
        name,
        type: type || 'team',
        description,
        isPrivate: isPrivate || false,
        createdBy,
      },
    });

    return NextResponse.json(channel, { status: 201 });
  } catch (error) {
    console.error('[COMMS_CHANNELS_POST]', error);
    return NextResponse.json({ error: 'Failed to create channel' }, { status: 500 });
  }
}

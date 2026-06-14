import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const status = url.searchParams.get('status');

    const where: Record<string, unknown> = {};
    if (status) where.status = status;

    const meetings = await db.videoMeeting.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(meetings);
  } catch (error) {
    console.error('[COMMS_MEETINGS_GET]', error);
    return NextResponse.json({ error: 'Failed to fetch meetings' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, description, hostId, meetingUrl, scheduledAt, participants } = body;

    if (!title || !hostId) {
      return NextResponse.json({ error: 'Title and hostId are required' }, { status: 400 });
    }

    const meeting = await db.videoMeeting.create({
      data: {
        title,
        description,
        hostId,
        meetingUrl,
        participants,
      },
    });

    return NextResponse.json(meeting, { status: 201 });
  } catch (error) {
    console.error('[COMMS_MEETINGS_POST]', error);
    return NextResponse.json({ error: 'Failed to create meeting' }, { status: 500 });
  }
}

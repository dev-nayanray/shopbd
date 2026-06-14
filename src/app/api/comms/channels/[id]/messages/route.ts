import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: channelId } = await params;
    const url = new URL(req.url);
    const limit = parseInt(url.searchParams.get('limit') || '50');
    const before = url.searchParams.get('before');

    const where: Record<string, unknown> = { channelId };
    if (before) where.createdAt = { lt: new Date(before) };

    const messages = await db.channelMessage.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return NextResponse.json(messages.reverse());
  } catch (error) {
    console.error('[COMMS_MESSAGES_GET]', error);
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: channelId } = await params;
    const body = await req.json();
    const { content, userId, type, metadata, replyToId } = body;

    if (!content || !userId) {
      return NextResponse.json({ error: 'Content and userId are required' }, { status: 400 });
    }

    const message = await db.channelMessage.create({
      data: {
        channelId,
        userId,
        content,
        type: type || 'text',
        metadata,
        replyToId,
      },
    });

    return NextResponse.json(message, { status: 201 });
  } catch (error) {
    console.error('[COMMS_MESSAGES_POST]', error);
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
  }
}

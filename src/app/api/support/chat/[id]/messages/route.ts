import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

function parseJsonField(value: string | null | undefined, fallback: unknown = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');

    const conversation = await db.chatConversation.findUnique({
      where: { id },
    });

    if (!conversation) {
      return NextResponse.json({ success: false, error: 'Conversation not found' }, { status: 404 });
    }

    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      db.chatMessage.findMany({
        where: { conversationId: id },
        orderBy: { createdAt: 'asc' },
        skip,
        take: limit,
      }),
      db.chatMessage.count({ where: { conversationId: id } }),
    ]);

    // Mark unread messages as read
    await db.chatMessage.updateMany({
      where: { conversationId: id, isRead: false },
      data: { isRead: true },
    });

    const enriched = messages.map((m) => ({
      ...m,
      attachments: parseJsonField(m.attachments, []),
    }));

    return NextResponse.json({
      success: true,
      data: enriched,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching chat messages:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch messages' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { senderId, senderType, message, attachments } = body;

    if (!message) {
      return NextResponse.json(
        { success: false, error: 'message is required' },
        { status: 400 }
      );
    }

    const conversation = await db.chatConversation.findUnique({
      where: { id },
    });

    if (!conversation) {
      return NextResponse.json({ success: false, error: 'Conversation not found' }, { status: 404 });
    }

    if (conversation.status === 'closed') {
      return NextResponse.json(
        { success: false, error: 'Conversation is closed' },
        { status: 400 }
      );
    }

    const chatMessage = await db.chatMessage.create({
      data: {
        conversationId: id,
        senderId: senderId || null,
        senderType: senderType || 'customer',
        message,
        attachments: attachments ? JSON.stringify(attachments) : '[]',
        isRead: false,
      },
    });

    // Update conversation status
    const updateData: Record<string, unknown> = {};
    if (senderType === 'agent' && conversation.status === 'waiting') {
      updateData.status = 'active';
      updateData.agentId = senderId || null;
    }

    await db.chatConversation.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          ...chatMessage,
          attachments: parseJsonField(chatMessage.attachments, []),
        },
        message: 'Message sent',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error sending chat message:', error);
    return NextResponse.json({ success: false, error: 'Failed to send message' }, { status: 500 });
  }
}

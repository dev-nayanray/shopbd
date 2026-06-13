import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const userId = searchParams.get('userId') || '';
    const status = searchParams.get('status') || '';
    const sort = searchParams.get('sort') || 'updatedAt';
    const order = searchParams.get('order') || 'desc';

    const where: Record<string, unknown> = {};
    if (userId) where.userId = userId;
    if (status) where.status = status;

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = { [sort]: order };

    const [conversations, total] = await Promise.all([
      db.chatConversation.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true, avatar: true } },
          _count: { select: { messages: true } },
          messages: {
            take: 1,
            orderBy: { createdAt: 'desc' },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      db.chatConversation.count({ where }),
    ]);

    const enriched = conversations.map((conv) => ({
      id: conv.id,
      userId: conv.userId,
      agentId: conv.agentId,
      status: conv.status,
      subject: conv.subject,
      user: conv.user,
      lastMessage: conv.messages[0] || null,
      messageCount: conv._count.messages,
      createdAt: conv.createdAt,
      updatedAt: conv.updatedAt,
    }));

    return NextResponse.json({
      success: true,
      data: enriched,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching chat conversations:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch conversations' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, subject, initialMessage } = body;

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'userId is required' },
        { status: 400 }
      );
    }

    const conversation = await db.chatConversation.create({
      data: {
        userId,
        status: 'waiting',
        subject: subject || null,
        messages: initialMessage
          ? {
              create: {
                senderId: userId,
                senderType: 'customer',
                message: initialMessage,
              },
            }
          : undefined,
      },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
      },
    });

    return NextResponse.json(
      { success: true, data: conversation, message: 'Conversation started' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating chat conversation:', error);
    return NextResponse.json({ success: false, error: 'Failed to start conversation' }, { status: 500 });
  }
}

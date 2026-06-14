import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    const where: Record<string, unknown> = {};
    if (userId) where.userId = userId;

    const conversations = await db.aiCopilotConversation.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      take: 50,
    });

    return NextResponse.json({ conversations });
  } catch (error) {
    console.error('Copilot Conversations GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch conversations' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const conversation = await db.aiCopilotConversation.create({
      data: {
        userId: body.userId || 'anonymous',
        title: body.title || 'New Conversation',
        context: body.context,
      },
    });
    return NextResponse.json(conversation, { status: 201 });
  } catch (error) {
    console.error('Copilot Conversations POST error:', error);
    return NextResponse.json({ error: 'Failed to create conversation' }, { status: 500 });
  }
}

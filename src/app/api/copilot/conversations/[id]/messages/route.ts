import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const messages = await db.aiCopilotMessage.findMany({
      where: { conversationId: id },
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json({ messages });
  } catch (error) {
    console.error('Copilot Messages GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const userMessage = body.content;

    // Verify conversation exists
    const conversation = await db.aiCopilotConversation.findUnique({
      where: { id },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });

    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
    }

    // Save user message
    const savedUserMessage = await db.aiCopilotMessage.create({
      data: {
        conversationId: id,
        role: 'user',
        content: userMessage,
      },
    });

    // Build message history for AI
    const conversationMessages = conversation.messages.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }));

    // Call ZAI SDK
    const zai = await ZAI.create();
    const response = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content:
            'You are ShopBD CommerceOS AI Business Copilot. You help business owners and managers analyze their e-commerce data, provide insights, suggest optimizations, and answer questions about sales, inventory, customers, marketing, and operations. Be concise, data-driven, and actionable in your responses. When relevant, suggest specific metrics to track or actions to take.',
        },
        ...conversationMessages,
        { role: 'user', content: userMessage },
      ],
      temperature: 0.3,
    });

    const assistantContent =
      response.choices?.[0]?.message?.content ||
      'I apologize, but I was unable to generate a response. Please try again.';

    // Generate insights based on the response
    const insights: Record<string, unknown> = {};
    if (assistantContent.includes('revenue') || assistantContent.includes('sales')) {
      insights.hasRevenueData = true;
    }
    if (assistantContent.includes('inventory') || assistantContent.includes('stock')) {
      insights.hasInventoryData = true;
    }

    // Save assistant message
    const savedAssistantMessage = await db.aiCopilotMessage.create({
      data: {
        conversationId: id,
        role: 'assistant',
        content: assistantContent,
        insights: Object.keys(insights).length > 0 ? JSON.stringify(insights) : null,
      },
    });

    // Update conversation timestamp
    await db.aiCopilotConversation.update({
      where: { id },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json({
      userMessage: savedUserMessage,
      assistantMessage: savedAssistantMessage,
    });
  } catch (error) {
    console.error('Copilot Messages POST error:', error);
    return NextResponse.json({ error: 'Failed to process message' }, { status: 500 });
  }
}

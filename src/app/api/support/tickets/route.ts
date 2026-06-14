import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const userId = searchParams.get('userId') || '';
    const status = searchParams.get('status') || '';
    const priority = searchParams.get('priority') || '';
    const category = searchParams.get('category') || '';
    const sort = searchParams.get('sort') || 'createdAt';
    const order = searchParams.get('order') || 'desc';

    const where: Record<string, unknown> = {};
    if (userId) where.userId = userId;
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (category) where.category = category;

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = { [sort]: order };

    const [tickets, total] = await Promise.all([
      db.supportTicket.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true, avatar: true } },
          _count: { select: { replies: true } },
        },
        orderBy,
        skip,
        take: limit,
      }),
      db.supportTicket.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: tickets,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching support tickets:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch tickets' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, subject, category, priority } = body;

    if (!userId || !subject) {
      return NextResponse.json(
        { success: false, error: 'userId and subject are required' },
        { status: 400 }
      );
    }

    const ticket = await db.supportTicket.create({
      data: {
        userId,
        subject,
        category: category || 'other',
        priority: priority || 'medium',
        status: 'open',
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    // Create notification for admin
    await db.notification.create({
      data: {
        userId,
        title: 'Support Ticket Created',
        message: `Your ticket "${subject}" has been created. We'll respond shortly.`,
        type: 'info',
      },
    });

    return NextResponse.json(
      { success: true, data: ticket, message: 'Support ticket created' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating support ticket:', error);
    return NextResponse.json({ success: false, error: 'Failed to create ticket' }, { status: 500 });
  }
}

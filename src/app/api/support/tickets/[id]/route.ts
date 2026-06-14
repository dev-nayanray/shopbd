import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const ticket = await db.supportTicket.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true, avatar: true } },
        replies: {
          orderBy: { createdAt: 'asc' },
          include: {
            // We don't have a user relation on TicketReply, just show userId info
          },
        },
      },
    });

    if (!ticket) {
      return NextResponse.json({ success: false, error: 'Ticket not found' }, { status: 404 });
    }

    // Enrich replies with user info
    const enrichedReplies = await Promise.all(
      ticket.replies.map(async (reply) => {
        if (reply.userId) {
          const user = await db.user.findUnique({
            where: { id: reply.userId },
            select: { id: true, name: true, email: true, avatar: true },
          });
          return { ...reply, user };
        }
        return { ...reply, user: null };
      })
    );

    return NextResponse.json({
      success: true,
      data: { ...ticket, replies: enrichedReplies },
    });
  } catch (error) {
    console.error('Error fetching ticket:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch ticket' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, priority, category } = body;

    const ticket = await db.supportTicket.findUnique({ where: { id } });
    if (!ticket) {
      return NextResponse.json({ success: false, error: 'Ticket not found' }, { status: 404 });
    }

    const data: Record<string, unknown> = {};
    if (status) {
      const validStatuses = ['open', 'in_progress', 'resolved', 'closed'];
      if (!validStatuses.includes(status)) {
        return NextResponse.json(
          { success: false, error: `Invalid status. Must be: ${validStatuses.join(', ')}` },
          { status: 400 }
        );
      }
      data.status = status;
    }
    if (priority) data.priority = priority;
    if (category) data.category = category;

    const updated = await db.supportTicket.update({
      where: { id },
      data,
      include: { user: { select: { id: true, name: true, email: true } } },
    });

    // Notify user about status change
    if (status) {
      await db.notification.create({
        data: {
          userId: ticket.userId,
          title: `Ticket ${status.charAt(0).toUpperCase() + status.slice(1)}`,
          message: `Your support ticket "${ticket.subject}" has been updated to: ${status}`,
          type: status === 'resolved' || status === 'closed' ? 'success' : 'info',
        },
      });
    }

    return NextResponse.json({ success: true, data: updated, message: 'Ticket updated' });
  } catch (error) {
    console.error('Error updating ticket:', error);
    return NextResponse.json({ success: false, error: 'Failed to update ticket' }, { status: 500 });
  }
}

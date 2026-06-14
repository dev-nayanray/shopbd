import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { userId, message, isAdmin, attachments } = body;

    if (!message) {
      return NextResponse.json(
        { success: false, error: 'message is required' },
        { status: 400 }
      );
    }

    const ticket = await db.supportTicket.findUnique({ where: { id } });
    if (!ticket) {
      return NextResponse.json({ success: false, error: 'Ticket not found' }, { status: 404 });
    }

    const reply = await db.ticketReply.create({
      data: {
        ticketId: id,
        userId: userId || null,
        isAdmin: isAdmin || false,
        message,
        attachments: attachments ? JSON.stringify(attachments) : '[]',
      },
    });

    // Update ticket status if it was open
    if (ticket.status === 'open') {
      await db.supportTicket.update({
        where: { id },
        data: { status: 'in_progress' },
      });
    }

    // If ticket was resolved/closed and user replies, reopen
    if ((ticket.status === 'resolved' || ticket.status === 'closed') && !isAdmin) {
      await db.supportTicket.update({
        where: { id },
        data: { status: 'open' },
      });
    }

    // Notify the other party
    if (isAdmin && ticket.userId) {
      await db.notification.create({
        data: {
          userId: ticket.userId,
          title: 'Ticket Reply',
          message: `Your support ticket "${ticket.subject}" has a new reply.`,
          type: 'info',
        },
      });
    }

    return NextResponse.json(
      { success: true, data: reply, message: 'Reply added' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error adding reply:', error);
    return NextResponse.json({ success: false, error: 'Failed to add reply' }, { status: 500 });
  }
}

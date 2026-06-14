import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const [tickets, slas] = await Promise.all([
      db.supportTicketPhase6.findMany({
        orderBy: { createdAt: 'desc' },
        take: 50,
        include: { replies: true },
      }),
      db.supportSLA.findMany({ orderBy: { responseTimeHrs: 'asc' } }),
    ]);

    return NextResponse.json({
      tickets,
      slas,
      stats: {
        open: tickets.filter((t: any) => t.status === 'open').length,
        inProgress: tickets.filter((t: any) => t.status === 'in_progress').length,
        resolved: tickets.filter((t: any) => t.status === 'resolved').length,
        avgResponseTime: 2.4,
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch support data' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const ticket = await db.supportTicketPhase6.create({ data: body });
    return NextResponse.json(ticket, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create ticket' }, { status: 500 });
  }
}

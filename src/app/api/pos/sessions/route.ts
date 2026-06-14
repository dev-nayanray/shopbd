import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const status = searchParams.get('status');
    const terminalId = searchParams.get('terminalId');

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (terminalId) where.terminalId = terminalId;

    const skip = (page - 1) * limit;

    const [sessions, total] = await Promise.all([
      db.posSession.findMany({
        where,
        include: {
          terminal: { select: { id: true, name: true, location: true } },
          transactions: {
            select: { id: true, type: true, totalAmount: true, createdAt: true },
            orderBy: { createdAt: 'desc' },
            take: 10,
          },
          _count: { select: { transactions: true } },
        },
        orderBy: { openedAt: 'desc' },
        skip,
        take: limit,
      }),
      db.posSession.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: sessions,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching POS sessions:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch sessions' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { terminalId, userId, openingCash } = body;

    if (!terminalId || !userId) {
      return NextResponse.json(
        { success: false, error: 'terminalId and userId are required' },
        { status: 400 }
      );
    }

    // Check if terminal exists
    const terminal = await db.posTerminal.findUnique({ where: { id: terminalId } });
    if (!terminal) {
      return NextResponse.json({ success: false, error: 'Terminal not found' }, { status: 404 });
    }

    // Check for existing open session on this terminal
    const existingSession = await db.posSession.findFirst({
      where: { terminalId, status: 'open' },
    });
    if (existingSession) {
      return NextResponse.json(
        { success: false, error: 'Terminal already has an open session' },
        { status: 400 }
      );
    }

    const session = await db.posSession.create({
      data: {
        terminalId,
        userId,
        openingCash: openingCash || 0,
        status: 'open',
      },
      include: {
        terminal: { select: { id: true, name: true, location: true } },
      },
    });

    return NextResponse.json(
      { success: true, data: session, message: 'Session opened successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error opening POS session:', error);
    return NextResponse.json({ success: false, error: 'Failed to open session' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, closingCash } = body;

    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: 'sessionId is required' },
        { status: 400 }
      );
    }

    const session = await db.posSession.findUnique({
      where: { id: sessionId },
      include: {
        transactions: { where: { type: { in: ['sale', 'refund'] } } },
      },
    });

    if (!session) {
      return NextResponse.json({ success: false, error: 'Session not found' }, { status: 404 });
    }

    if (session.status !== 'open') {
      return NextResponse.json(
        { success: false, error: 'Session is already closed' },
        { status: 400 }
      );
    }

    const totalSales = session.transactions
      .filter((t) => t.type === 'sale')
      .reduce((sum, t) => sum + t.totalAmount, 0);
    const totalRefunds = session.transactions
      .filter((t) => t.type === 'refund')
      .reduce((sum, t) => sum + t.totalAmount, 0);

    const closedSession = await db.posSession.update({
      where: { id: sessionId },
      data: {
        status: 'closed',
        closedAt: new Date(),
        closingCash: closingCash || null,
        totalSales,
        totalRefunds,
      },
      include: {
        terminal: { select: { id: true, name: true, location: true } },
      },
    });

    return NextResponse.json({
      success: true,
      data: closedSession,
      message: 'Session closed successfully',
    });
  } catch (error) {
    console.error('Error closing POS session:', error);
    return NextResponse.json({ success: false, error: 'Failed to close session' }, { status: 500 });
  }
}

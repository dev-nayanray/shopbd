import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const sessions = await db.sessionMonitor.findMany({
      where: { isActive: true },
      orderBy: { lastActivity: 'desc' },
    });

    return NextResponse.json(sessions);
  } catch (error) {
    console.error('[SECURITY_SESSIONS_GET]', error);
    return NextResponse.json({ error: 'Failed to fetch sessions' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, sessionId } = body;

    const where: Record<string, unknown> = {};
    if (id) where.id = id;
    if (sessionId) where.sessionId = sessionId;

    if (!id && !sessionId) {
      return NextResponse.json({ error: 'Session ID or record ID is required' }, { status: 400 });
    }

    await db.sessionMonitor.updateMany({
      where,
      data: { isActive: false },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[SECURITY_SESSIONS_DELETE]', error);
    return NextResponse.json({ error: 'Failed to terminate session' }, { status: 500 });
  }
}

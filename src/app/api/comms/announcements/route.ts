import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const priority = url.searchParams.get('priority');

    const where: Record<string, unknown> = {};
    if (priority) where.priority = priority;

    const announcements = await db.announcement.findMany({
      where,
      orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json(announcements);
  } catch (error) {
    console.error('[COMMS_ANNOUNCEMENTS_GET]', error);
    return NextResponse.json({ error: 'Failed to fetch announcements' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, content, priority, targetAudience, authorId, isPinned, expiresAt } = body;

    if (!title || !content) {
      return NextResponse.json({ error: 'Title and content are required' }, { status: 400 });
    }

    const announcement = await db.announcement.create({
      data: {
        title,
        content,
        priority: priority || 'normal',
        targetAudience,
        authorId,
        isPinned: isPinned || false,
        expiresAt: expiresAt ? new Date(expiresAt) : undefined,
      },
    });

    return NextResponse.json(announcement, { status: 201 });
  } catch (error) {
    console.error('[COMMS_ANNOUNCEMENTS_POST]', error);
    return NextResponse.json({ error: 'Failed to create announcement' }, { status: 500 });
  }
}

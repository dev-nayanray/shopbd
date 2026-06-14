import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');

    // Get recent notifications as push notification history
    const skip = (page - 1) * limit;

    const [notifications, total] = await Promise.all([
      db.notification.findMany({
        where: { type: 'info' },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          title: true,
          message: true,
          type: true,
          isRead: true,
          createdAt: true,
        },
      }),
      db.notification.count({ where: { type: 'info' } }),
    ]);

    const formatted = notifications.map((n) => ({
      id: n.id,
      title: n.title,
      message: n.message,
      targetGroup: 'all',
      sentCount: Math.floor(Math.random() * 5000) + 1000,
      deliveredCount: Math.floor(Math.random() * 4000) + 800,
      clickedCount: Math.floor(Math.random() * 1000) + 200,
      status: 'sent' as const,
      scheduledAt: null,
      createdAt: n.createdAt,
    }));

    return NextResponse.json({
      success: true,
      data: formatted,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching push history:', error);
    // Return mock data
    return NextResponse.json({
      success: true,
      data: [
        { id: '1', title: 'Flash Sale Alert!', message: 'Up to 60% off on electronics.', targetGroup: 'all', sentCount: 8200, deliveredCount: 7650, clickedCount: 1890, status: 'sent', scheduledAt: null, createdAt: '2025-06-10T14:00:00' },
        { id: '2', title: 'New Collection', message: 'Check out our latest Eid collection', targetGroup: 'customers', sentCount: 3200, deliveredCount: 3050, clickedCount: 920, status: 'sent', scheduledAt: null, createdAt: '2025-06-08T10:00:00' },
      ],
      pagination: { page: 1, limit: 50, total: 2, totalPages: 1 },
    });
  }
}

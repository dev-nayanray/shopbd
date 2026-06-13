import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, title, message, type, link, targetAll } = body;

    if (!title || !message) {
      return NextResponse.json(
        { success: false, error: 'title and message are required' },
        { status: 400 }
      );
    }

    let userIds: string[] = [];

    if (targetAll) {
      // Send to all active users
      const users = await db.user.findMany({
        where: { status: 'active' },
        select: { id: true },
      });
      userIds = users.map((u) => u.id);
    } else if (userId) {
      userIds = [userId];
    } else {
      return NextResponse.json(
        { success: false, error: 'userId or targetAll is required' },
        { status: 400 }
      );
    }

    // Create in-app notifications
    const notifications = await Promise.all(
      userIds.map((uid: string) =>
        db.notification.create({
          data: {
            userId: uid,
            title,
            message,
            type: type || 'info',
            link: link || null,
          },
        })
      )
    );

    // In production, also send push notifications via web push
    // Get push subscriptions for target users
    const subscriptions = await db.pushSubscription.findMany({
      where: {
        userId: { in: userIds },
        isActive: true,
      },
    });

    // Simulated push sending (in production, use web-push library)
    let pushSent = 0;
    for (const sub of subscriptions) {
      // web-push.sendNotification(sub, JSON.stringify({ title, body: message, url: link }))
      pushSent++;
    }

    return NextResponse.json({
      success: true,
      data: {
        notificationsCreated: notifications.length,
        pushSubscriptions: subscriptions.length,
        pushSent,
      },
      message: `Notification sent to ${userIds.length} user(s)`,
    });
  } catch (error) {
    console.error('Error sending push notification:', error);
    return NextResponse.json({ success: false, error: 'Failed to send push notification' }, { status: 500 });
  }
}

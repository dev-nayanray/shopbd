import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, endpoint, p256dh, auth, userAgent } = body;

    if (!userId || !endpoint) {
      return NextResponse.json(
        { success: false, error: 'userId and endpoint are required' },
        { status: 400 }
      );
    }

    // Check if already subscribed
    const existing = await db.pushSubscription.findFirst({
      where: { userId, endpoint },
    });

    if (existing) {
      // Update existing subscription
      const updated = await db.pushSubscription.update({
        where: { id: existing.id },
        data: {
          p256dh: p256dh || existing.p256dh,
          auth: auth || existing.auth,
          userAgent: userAgent || existing.userAgent,
          isActive: true,
        },
      });

      return NextResponse.json({ success: true, data: updated, message: 'Subscription updated' });
    }

    const subscription = await db.pushSubscription.create({
      data: {
        userId,
        endpoint,
        p256dh: p256dh || null,
        auth: auth || null,
        userAgent: userAgent || null,
        isActive: true,
      },
    });

    return NextResponse.json(
      { success: true, data: subscription, message: 'Subscribed to push notifications' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error subscribing to push:', error);
    return NextResponse.json({ success: false, error: 'Failed to subscribe' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';

/**
 * Get recent login attempts for the current user.
 */
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const loginAttempts = await db.loginAttempt.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
      select: {
        id: true,
        email: true,
        ip: true,
        userAgent: true,
        success: true,
        reason: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      loginAttempts,
      total: loginAttempts.length,
    });
  } catch (error) {
    console.error('[Auth] Get login attempts error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch login history' },
      { status: 500 }
    );
  }
}

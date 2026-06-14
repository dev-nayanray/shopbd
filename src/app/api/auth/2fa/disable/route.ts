import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { verifyPassword } from '@/lib/auth-utils';
import { db } from '@/lib/db';

/**
 * Disable 2FA on the user's account.
 * Requires password confirmation for security.
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const body = await request.json();
    const { password } = body;

    if (!password) {
      return NextResponse.json(
        { error: 'Current password is required to disable 2FA' },
        { status: 400 }
      );
    }

    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, password: true, twoFactorEnabled: true, twoFactorSecret: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Verify current password
    const isValidPassword = await verifyPassword(password, user.password);
    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Invalid password' },
        { status: 400 }
      );
    }

    if (!user.twoFactorEnabled) {
      return NextResponse.json(
        { error: '2FA is not enabled on this account' },
        { status: 400 }
      );
    }

    // Disable 2FA and clear the secret
    await db.user.update({
      where: { id: user.id },
      data: {
        twoFactorEnabled: false,
        twoFactorSecret: null,
      },
    });

    // Delete any 2FA confirmation records
    await db.twoFactorConfirmation.deleteMany({
      where: { userId: user.id },
    });

    return NextResponse.json({
      message: '2FA has been disabled successfully.',
      enabled: false,
    });
  } catch (error) {
    console.error('[Auth] 2FA disable error:', error);
    return NextResponse.json(
      { error: 'Failed to disable 2FA. Please try again.' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';
import { verifyPassword } from '@/lib/auth-utils';
import crypto from 'crypto';

/**
 * Generate a TOTP secret and return QR code data.
 * The user must verify with a TOTP code before 2FA is fully enabled.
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
        { error: 'Current password is required to enable 2FA' },
        { status: 400 }
      );
    }

    // Verify current password
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, password: true, twoFactorEnabled: true, email: true, name: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const isValidPassword = await verifyPassword(password, user.password);
    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Invalid password' },
        { status: 400 }
      );
    }

    if (user.twoFactorEnabled) {
      return NextResponse.json(
        { error: '2FA is already enabled on this account' },
        { status: 400 }
      );
    }

    // Generate TOTP secret (base32 encoded)
    const secret = crypto.randomBytes(20).toString('base64');

    // Store the secret temporarily (not yet enabled — user must verify first)
    await db.user.update({
      where: { id: user.id },
      data: { twoFactorSecret: secret },
    });

    // Generate otpauth URI for QR code
    const issuer = 'ShopBD';
    const accountName = user.email;
    const otpAuthUrl = `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(accountName)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}`;

    return NextResponse.json({
      message: 'Scan the QR code with your authenticator app, then verify with a code.',
      secret,
      otpAuthUrl,
      manualEntryKey: secret,
    });
  } catch (error) {
    console.error('[Auth] 2FA enable error:', error);
    return NextResponse.json(
      { error: 'Failed to enable 2FA. Please try again.' },
      { status: 500 }
    );
  }
}

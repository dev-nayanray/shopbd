import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/lib/db';

/**
 * Verify a TOTP code and enable 2FA on the user's account.
 * This is the second step after /2fa/enable.
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const body = await request.json();
    const { code } = body;

    if (!code) {
      return NextResponse.json(
        { error: 'Verification code is required' },
        { status: 400 }
      );
    }

    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, twoFactorEnabled: true, twoFactorSecret: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (user.twoFactorEnabled) {
      return NextResponse.json(
        { error: '2FA is already enabled' },
        { status: 400 }
      );
    }

    if (!user.twoFactorSecret) {
      return NextResponse.json(
        { error: 'Please generate a 2FA secret first by enabling 2FA' },
        { status: 400 }
      );
    }

    // Verify the TOTP code
    const isValidCode = verifyTOTP(code, user.twoFactorSecret);
    if (!isValidCode) {
      return NextResponse.json(
        { error: 'Invalid verification code. Please try again.' },
        { status: 400 }
      );
    }

    // Enable 2FA
    await db.user.update({
      where: { id: user.id },
      data: { twoFactorEnabled: true },
    });

    // Create a 2FA confirmation record
    await db.twoFactorConfirmation.create({
      data: {
        userId: user.id,
        token: crypto.randomBytes(32).toString('hex'),
        expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      },
    });

    return NextResponse.json({
      message: '2FA has been enabled successfully!',
      enabled: true,
    });
  } catch (error) {
    console.error('[Auth] 2FA verify error:', error);
    return NextResponse.json(
      { error: 'Failed to verify 2FA code. Please try again.' },
      { status: 500 }
    );
  }
}

// ============ TOTP VERIFICATION ============

/**
 * Verify a TOTP code against a secret.
 * Uses the standard TOTP algorithm (RFC 6238) with 30-second time steps.
 * Checks current and adjacent time steps for clock drift tolerance.
 */
function verifyTOTP(code: string, secret: string): boolean {
  const timeStep = 30; // seconds
  const currentTime = Math.floor(Date.now() / 1000);
  const timeCounter = Math.floor(currentTime / timeStep);

  // Check current and ±1 time step for clock drift
  for (let i = -1; i <= 1; i++) {
    const counter = timeCounter + i;
    const expectedCode = generateTOTP(secret, counter);
    if (code === expectedCode) {
      return true;
    }
  }

  return false;
}

/**
 * Generate a TOTP code for a given secret and counter.
 * HMAC-SHA1 based implementation (RFC 4226).
 */
function generateTOTP(secret: string, counter: number): string {
  // Decode base64 secret
  const secretBuffer = Buffer.from(secret, 'base64');

  // Convert counter to 8-byte buffer (big-endian)
  const counterBuffer = Buffer.alloc(8);
  counterBuffer.writeBigUInt64BE(BigInt(counter));

  // HMAC-SHA1
  const hmac = crypto.createHmac('sha1', secretBuffer);
  hmac.update(counterBuffer);
  const hmacResult = hmac.digest();

  // Dynamic truncation
  const offset = hmacResult[hmacResult.length - 1] & 0x0f;
  const binary =
    ((hmacResult[offset] & 0x7f) << 24) |
    ((hmacResult[offset + 1] & 0xff) << 16) |
    ((hmacResult[offset + 2] & 0xff) << 8) |
    (hmacResult[offset + 3] & 0xff);

  // 6-digit code
  const otp = binary % 1000000;
  return otp.toString().padStart(6, '0');
}

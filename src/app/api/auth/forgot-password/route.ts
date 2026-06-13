import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { generatePasswordResetToken } from '@/lib/auth-utils';
import { rateLimit, getClientKey } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    // Rate limit
    const rateLimitResult = rateLimit(getClientKey(request, 'forgot-password'), {
      windowMs: 15 * 60 * 1000, // 15 minutes
      maxRequests: 3,
    });
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.', retryAfter: rateLimitResult.retryAfter },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Always return the same response to prevent email enumeration
    const successResponse = NextResponse.json(
      { message: 'If an account with this email exists, a password reset link has been sent.' },
      { status: 200 }
    );

    const user = await db.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      // Don't reveal whether the email exists
      return successResponse;
    }

    // Invalidate any existing password reset tokens for this email
    await db.passwordResetToken.updateMany({
      where: { email: normalizedEmail, used: false },
      data: { used: true },
    });

    // Generate new token
    const token = generatePasswordResetToken();
    const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await db.passwordResetToken.create({
      data: {
        email: normalizedEmail,
        token,
        expires,
      },
    });

    // In production, send password reset email here
    console.log(`[Auth] Password reset requested for: ${normalizedEmail}, token: ${token}`);

    // Include token in development mode for testing
    return NextResponse.json({
      message: 'If an account with this email exists, a password reset link has been sent.',
      // For development/testing only
      resetToken: process.env.NODE_ENV === 'development' ? token : undefined,
    });
  } catch (error) {
    console.error('[Auth] Forgot password error:', error);
    return NextResponse.json(
      { error: 'Failed to process request. Please try again.' },
      { status: 500 }
    );
  }
}

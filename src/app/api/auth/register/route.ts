import { NextRequest, NextResponse } from 'next/server';
import { hashPassword, isValidEmail, validatePasswordStrength, generateVerificationToken } from '@/lib/auth-utils';
import { db } from '@/lib/db';
import { rateLimit, getClientKey } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    // Rate limit
    const rateLimitResult = rateLimit(getClientKey(request, 'register'), {
      windowMs: 60 * 60 * 1000,
      maxRequests: 5,
    });
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Too many registration attempts. Please try again later.', retryAfter: rateLimitResult.retryAfter },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { email, password, name, phone } = body;

    // Validate required fields
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Validate email format
    const normalizedEmail = email.toLowerCase().trim();
    if (!isValidEmail(normalizedEmail)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Validate password strength
    const passwordCheck = validatePasswordStrength(password);
    if (!passwordCheck.isValid) {
      return NextResponse.json(
        { error: passwordCheck.errors.join('. ') },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'An account with this email already exists' },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Generate email verification token
    const verificationToken = generateVerificationToken();
    const verificationExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

    // Create user
    const user = await db.user.create({
      data: {
        email: normalizedEmail,
        name: name?.trim() || null,
        phone: phone?.trim() || null,
        password: hashedPassword,
        role: 'customer',
        status: 'active',
        twoFactorEnabled: false,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatar: true,
        phone: true,
        status: true,
        createdAt: true,
      },
    });

    // Create verification token
    await db.verificationToken.create({
      data: {
        identifier: user.email,
        token: verificationToken,
        expires: verificationExpiry,
      },
    });

    return NextResponse.json(
      {
        user,
        message: 'Registration successful! Please verify your email.',
        verificationToken: process.env.NODE_ENV === 'development' ? verificationToken : undefined,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('[Auth] Registration error:', error?.message || error);
    return NextResponse.json(
      { error: 'Registration failed. Please try again.' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/admin/users - List users with search, filter, sort, pagination
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const role = searchParams.get('role') || '';
    const status = searchParams.get('status') || '';
    const sort = searchParams.get('sort') || 'createdAt';
    const order = searchParams.get('order') || 'desc';
    const dateFrom = searchParams.get('dateFrom') || '';
    const dateTo = searchParams.get('dateTo') || '';

    // Build where clause
    const where: Record<string, unknown> = {};

    // Search filter (name, email, phone)
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { phone: { contains: search } },
      ];
    }

    // Role filter
    if (role) {
      where.role = role;
    }

    // Status filter
    if (status) {
      where.status = status;
    }

    // Date range filter
    if (dateFrom || dateTo) {
      where.createdAt = {
        ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
        ...(dateTo ? { lte: new Date(dateTo) } : {}),
      };
    }

    const skip = (page - 1) * limit;

    // Build orderBy
    const orderBy: Record<string, string> = {};
    orderBy[sort] = order;

    const [users, total] = await Promise.all([
      db.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          avatar: true,
          phone: true,
          company: true,
          jobTitle: true,
          department: true,
          bio: true,
          address: true,
          city: true,
          state: true,
          country: true,
          zipCode: true,
          emailVerifiedAt: true,
          twoFactorEnabled: true,
          status: true,
          loyaltyPoints: true,
          referralCode: true,
          referredBy: true,
          lastLoginAt: true,
          lastLoginIp: true,
          lastLoginDevice: true,
          loginCount: true,
          createdAt: true,
          updatedAt: true,
          userRoles: {
            select: {
              id: true,
              roleId: true,
              role: {
                select: {
                  id: true,
                  name: true,
                  label: true,
                  color: true,
                  priority: true,
                },
              },
            },
            orderBy: { role: { priority: 'desc' } },
          },
          _count: {
            select: {
              orders: true,
              reviews: true,
            },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      db.user.count({ where }),
    ]);

    const formattedUsers = users.map((user) => ({
      ...user,
      ordersCount: user._count.orders,
      reviewsCount: user._count.reviews,
      _count: undefined,
    }));

    return NextResponse.json({
      success: true,
      users: formattedUsers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}

// POST /api/admin/users - Create a new user
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      email,
      name,
      password,
      role = 'customer',
      phone,
      company,
      jobTitle,
      department,
      bio,
      address,
      city,
      state,
      country,
      zipCode,
      status = 'active',
      loyaltyPoints = 0,
      twoFactorEnabled = false,
    } = body;

    // Validate required fields
    if (!email) {
      return NextResponse.json(
        { success: false, error: 'Email is required' },
        { status: 400 }
      );
    }
    if (!password) {
      return NextResponse.json(
        { success: false, error: 'Password is required' },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 6 characters' },
        { status: 400 }
      );
    }

    // Check if email already exists
    const existingUser = await db.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json(
        { success: false, error: 'Email already exists' },
        { status: 409 }
      );
    }

    // Hash password using SHA-256
    const crypto = await import('crypto');
    const hashedPassword = crypto
      .createHash('sha256')
      .update(password)
      .digest('hex');

    // Create user
    const user = await db.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
        role,
        phone,
        company,
        jobTitle,
        department,
        bio,
        address,
        city,
        state,
        country,
        zipCode,
        status,
        loyaltyPoints,
        twoFactorEnabled,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatar: true,
        phone: true,
        company: true,
        jobTitle: true,
        department: true,
        bio: true,
        address: true,
        city: true,
        state: true,
        country: true,
        zipCode: true,
        emailVerifiedAt: true,
        twoFactorEnabled: true,
        status: true,
        loyaltyPoints: true,
        referralCode: true,
        referredBy: true,
        lastLoginAt: true,
        lastLoginIp: true,
        lastLoginDevice: true,
        loginCount: true,
        createdAt: true,
        updatedAt: true,
        userRoles: {
          select: {
            id: true,
            roleId: true,
            role: {
              select: {
                id: true,
                name: true,
                label: true,
                color: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json(
      { success: true, user },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create user' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/admin/users/[id] - Get a single user by ID
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const user = await db.user.findUnique({
      where: { id },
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
        twoFactorSecret: true,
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
                description: true,
                color: true,
                priority: true,
                isSystem: true,
              },
            },
          },
          orderBy: { role: { priority: 'desc' } },
        },
        _count: {
          select: {
            orders: true,
            reviews: true,
            wishlistItems: true,
            cartItems: true,
            notifications: true,
            supportTickets: true,
            addresses: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    const formattedUser = {
      ...user,
      ordersCount: user._count.orders,
      reviewsCount: user._count.reviews,
      wishlistCount: user._count.wishlistItems,
      cartItemsCount: user._count.cartItems,
      notificationsCount: user._count.notifications,
      supportTicketsCount: user._count.supportTickets,
      addressesCount: user._count.addresses,
      _count: undefined,
    };

    return NextResponse.json({
      success: true,
      user: formattedUser,
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch user' },
      { status: 500 }
    );
  }
}

// PUT /api/admin/users/[id] - Update a user
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Check if user exists
    const existingUser = await db.user.findUnique({ where: { id } });
    if (!existingUser) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Build update data
    const updateData: Record<string, unknown> = {};
    const updatableFields = [
      'name', 'phone', 'company', 'jobTitle', 'department',
      'bio', 'address', 'city', 'state', 'country', 'zipCode',
      'avatar', 'twoFactorEnabled', 'loyaltyPoints',
    ];

    for (const field of updatableFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    // Handle email change (check uniqueness)
    if (body.email !== undefined && body.email !== existingUser.email) {
      const emailExists = await db.user.findUnique({
        where: { email: body.email },
      });
      if (emailExists) {
        return NextResponse.json(
          { success: false, error: 'Email already exists' },
          { status: 409 }
        );
      }
      updateData.email = body.email;
    }

    // Handle password change
    if (body.password) {
      if (body.password.length < 6) {
        return NextResponse.json(
          { success: false, error: 'Password must be at least 6 characters' },
          { status: 400 }
        );
      }
      const crypto = await import('crypto');
      updateData.password = crypto
        .createHash('sha256')
        .update(body.password)
        .digest('hex');
    }

    // Handle role change
    if (body.role !== undefined) {
      updateData.role = body.role;
    }

    // Handle status change
    if (body.status !== undefined) {
      updateData.status = body.status;
    }

    // Handle email verification
    if (body.emailVerified !== undefined) {
      updateData.emailVerifiedAt = body.emailVerified ? new Date() : null;
    }

    // Update user
    const user = await db.user.update({
      where: { id },
      data: updateData,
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

    return NextResponse.json({
      success: true,
      user,
    });
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update user' },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/users/[id] - Delete user (soft delete by default)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if user exists
    const existingUser = await db.user.findUnique({ where: { id } });
    if (!existingUser) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    const { searchParams } = new URL(request.url);
    const hardDelete = searchParams.get('hard') === 'true';

    if (hardDelete) {
      // Hard delete - actually remove from database
      await db.user.delete({ where: { id } });
      return NextResponse.json({
        success: true,
        message: 'User permanently deleted',
      });
    } else {
      // Soft delete - set status to 'banned'
      await db.user.update({
        where: { id },
        data: { status: 'banned' },
      });
      return NextResponse.json({
        success: true,
        message: 'User suspended (soft delete)',
      });
    }
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete user' },
      { status: 500 }
    );
  }
}

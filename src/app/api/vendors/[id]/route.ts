import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const vendor = await db.vendorProfile.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true, avatar: true, phone: true } },
        products: {
          where: { isActive: true },
          select: {
            id: true,
            name: true,
            slug: true,
            price: true,
            comparePrice: true,
            mainImage: true,
            isActive: true,
            stock: true,
            createdAt: true,
          },
          take: 20,
          orderBy: { createdAt: 'desc' },
        },
        reviews: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: {
            user: { select: { id: true, name: true, avatar: true } },
          },
        },
        _count: { select: { products: true, reviews: true, withdrawals: true } },
      },
    });

    if (!vendor) {
      return NextResponse.json({ success: false, error: 'Vendor not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: vendor });
  } catch (error) {
    console.error('Error fetching vendor:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch vendor' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const allowedFields = [
      'storeName', 'description', 'logo', 'banner', 'phone', 'address',
      'bankName', 'bankAccount', 'bankBranch', 'routingNumber',
      'facebook', 'instagram', 'website',
      'metaTitle', 'metaDescription',
      'commissionRate', 'nidNumber', 'tradeLicense',
    ];

    const data: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        data[field] = body[field];
      }
    }

    // If storeName is being updated, regenerate slug
    if (body.storeName) {
      const storeSlug = body.storeName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      let finalSlug = storeSlug;
      let slugCounter = 1;
      const existing = await db.vendorProfile.findFirst({
        where: { storeSlug: finalSlug, NOT: { id } },
      });
      while (existing) {
        finalSlug = `${storeSlug}-${slugCounter}`;
        slugCounter++;
        const check = await db.vendorProfile.findFirst({
          where: { storeSlug: finalSlug, NOT: { id } },
        });
        if (!check) break;
      }
      data.storeSlug = finalSlug;
    }

    const vendor = await db.vendorProfile.update({
      where: { id },
      data,
      include: {
        user: { select: { id: true, name: true, email: true, avatar: true } },
      },
    });

    return NextResponse.json({ success: true, data: vendor, message: 'Vendor profile updated' });
  } catch (error) {
    console.error('Error updating vendor:', error);
    return NextResponse.json({ success: false, error: 'Failed to update vendor' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const vendor = await db.vendorProfile.findUnique({ where: { id } });
    if (!vendor) {
      return NextResponse.json({ success: false, error: 'Vendor not found' }, { status: 404 });
    }

    // Instead of deleting, suspend the vendor
    await db.vendorProfile.update({
      where: { id },
      data: { status: 'suspended' },
    });

    return NextResponse.json({ success: true, message: 'Vendor suspended successfully' });
  } catch (error) {
    console.error('Error deleting vendor:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete vendor' }, { status: 500 });
  }
}

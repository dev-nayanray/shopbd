import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const sort = searchParams.get('sort') || 'createdAt';
    const order = searchParams.get('order') || 'desc';

    const where: Record<string, unknown> = {};

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { storeName: { contains: search } },
        { description: { contains: search } },
        { phone: { contains: search } },
        { address: { contains: search } },
      ];
    }

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = { [sort]: order };

    const [vendors, total] = await Promise.all([
      db.vendorProfile.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true, avatar: true } },
          _count: { select: { products: true, reviews: true, withdrawals: true } },
        },
        orderBy,
        skip,
        take: limit,
      }),
      db.vendorProfile.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: vendors,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching vendors:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch vendors' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      userId,
      storeName,
      description,
      phone,
      address,
      bankName,
      bankAccount,
      bankBranch,
      routingNumber,
      nidNumber,
      tradeLicense,
      facebook,
      instagram,
      website,
    } = body;

    if (!userId || !storeName) {
      return NextResponse.json(
        { success: false, error: 'userId and storeName are required' },
        { status: 400 }
      );
    }

    // Check if user already has a vendor profile
    const existing = await db.vendorProfile.findUnique({ where: { userId } });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'User already has a vendor profile' },
        { status: 400 }
      );
    }

    // Generate store slug
    const storeSlug = storeName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    // Ensure slug is unique
    let finalSlug = storeSlug;
    let slugCounter = 1;
    while (await db.vendorProfile.findUnique({ where: { storeSlug: finalSlug } })) {
      finalSlug = `${storeSlug}-${slugCounter}`;
      slugCounter++;
    }

    const vendor = await db.vendorProfile.create({
      data: {
        userId,
        storeName,
        storeSlug: finalSlug,
        description: description || null,
        phone: phone || null,
        address: address || null,
        bankName: bankName || null,
        bankAccount: bankAccount || null,
        bankBranch: bankBranch || null,
        routingNumber: routingNumber || null,
        nidNumber: nidNumber || null,
        tradeLicense: tradeLicense || null,
        facebook: facebook || null,
        instagram: instagram || null,
        website: website || null,
        status: 'pending',
      },
      include: {
        user: { select: { id: true, name: true, email: true, avatar: true } },
      },
    });

    return NextResponse.json(
      { success: true, data: vendor, message: 'Vendor application submitted successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating vendor:', error);
    return NextResponse.json({ success: false, error: 'Failed to create vendor application' }, { status: 500 });
  }
}

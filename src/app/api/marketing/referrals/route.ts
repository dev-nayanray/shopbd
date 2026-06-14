import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const referrerId = searchParams.get('referrerId') || '';
    const status = searchParams.get('status') || '';
    const sort = searchParams.get('sort') || 'createdAt';
    const order = searchParams.get('order') || 'desc';

    const where: Record<string, unknown> = {};
    if (referrerId) where.referrerId = referrerId;
    if (status) where.status = status;

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = { [sort]: order };

    const [referrals, total] = await Promise.all([
      db.referral.findMany({
        where,
        include: {
          referrer: { select: { id: true, name: true, email: true } },
          referred: { select: { id: true, name: true, email: true } },
        },
        orderBy,
        skip,
        take: limit,
      }),
      db.referral.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: referrals,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching referrals:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch referrals' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { referrerId, referredId, rewardType, rewardAmount } = body;

    if (!referrerId || !referredId) {
      return NextResponse.json(
        { success: false, error: 'referrerId and referredId are required' },
        { status: 400 }
      );
    }

    // Check if already referred
    const existing = await db.referral.findUnique({ where: { referredId } });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'User has already been referred' },
        { status: 400 }
      );
    }

    // Generate referral code
    const code = `REF-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    // Ensure code is unique
    let finalCode = code;
    while (await db.referral.findUnique({ where: { code: finalCode } })) {
      finalCode = `REF-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
    }

    const referral = await db.referral.create({
      data: {
        referrerId,
        referredId,
        code: finalCode,
        rewardType: rewardType || 'points',
        rewardAmount: rewardAmount || 100,
        status: 'pending',
      },
      include: {
        referrer: { select: { id: true, name: true, email: true } },
        referred: { select: { id: true, name: true, email: true } },
      },
    });

    // Award loyalty points to referrer if reward type is points
    if (rewardType === 'points' || !rewardType) {
      await db.loyaltyTransaction.create({
        data: {
          userId: referrerId,
          points: rewardAmount || 100,
          type: 'bonus',
          reason: 'Referral bonus',
          referenceId: referral.id,
        },
      });

      await db.user.update({
        where: { id: referrerId },
        data: { loyaltyPoints: { increment: rewardAmount || 100 } },
      });
    }

    return NextResponse.json(
      { success: true, data: referral, message: 'Referral created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating referral:', error);
    return NextResponse.json({ success: false, error: 'Failed to create referral' }, { status: 500 });
  }
}

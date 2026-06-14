import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const type = searchParams.get('type') || '';
    const sort = searchParams.get('sort') || 'createdAt';
    const order = searchParams.get('order') || 'desc';

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'userId is required' },
        { status: 400 }
      );
    }

    const user = await db.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, loyaltyPoints: true },
    });

    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    const where: Record<string, unknown> = { userId };
    if (type) where.type = type;

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = { [sort]: order };

    const [transactions, total] = await Promise.all([
      db.loyaltyTransaction.findMany({ where, orderBy, skip, take: limit }),
      db.loyaltyTransaction.count({ where }),
    ]);

    // Calculate summary
    const allTransactions = await db.loyaltyTransaction.findMany({ where: { userId } });
    const totalEarned = allTransactions.filter((t) => t.points > 0).reduce((sum, t) => sum + t.points, 0);
    const totalRedeemed = allTransactions.filter((t) => t.points < 0).reduce((sum, t) => sum + Math.abs(t.points), 0);

    return NextResponse.json({
      success: true,
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          currentPoints: user.loyaltyPoints,
          totalEarned,
          totalRedeemed,
        },
        transactions,
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      },
    });
  } catch (error) {
    console.error('Error fetching loyalty data:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch loyalty data' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, points, reason, referenceId } = body;

    if (!userId || !points || !reason) {
      return NextResponse.json(
        { success: false, error: 'userId, points, and reason are required' },
        { status: 400 }
      );
    }

    const user = await db.user.findUnique({ where: { id: userId } });
    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    if (points < 0 && Math.abs(points) > user.loyaltyPoints) {
      return NextResponse.json(
        { success: false, error: 'Insufficient loyalty points' },
        { status: 400 }
      );
    }

    const transaction = await db.loyaltyTransaction.create({
      data: {
        userId,
        points,
        type: points > 0 ? 'earn' : 'redeem',
        reason,
        referenceId: referenceId || null,
      },
    });

    await db.user.update({
      where: { id: userId },
      data: { loyaltyPoints: { increment: points } },
    });

    return NextResponse.json(
      { success: true, data: transaction, message: 'Loyalty transaction processed' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error processing loyalty transaction:', error);
    return NextResponse.json({ success: false, error: 'Failed to process loyalty transaction' }, { status: 500 });
  }
}

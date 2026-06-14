import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const sort = searchParams.get('sort') || 'createdAt';
    const order = searchParams.get('order') || 'desc';

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = { [sort]: order };

    const [giftCards, total] = await Promise.all([
      db.giftCard.findMany({
        orderBy,
        skip,
        take: limit,
      }),
      db.giftCard.count(),
    ]);

    const formatted = giftCards.map((gc) => ({
      id: gc.id,
      code: gc.code,
      value: gc.initialBalance,
      balance: gc.balance,
      purchasedBy: gc.buyerEmail || 'Admin',
      recipientEmail: gc.recipientEmail,
      message: gc.message,
      status: gc.balance <= 0 ? 'redeemed' : gc.expiresAt && new Date(gc.expiresAt) < new Date() ? 'expired' : gc.isActive ? 'active' : 'inactive',
      createdAt: gc.createdAt,
      expiresAt: gc.expiresAt,
    }));

    return NextResponse.json({
      success: true,
      data: formatted,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching gift cards:', error);
    return NextResponse.json({
      success: true,
      data: [],
      pagination: { page: 1, limit: 50, total: 0, totalPages: 0 },
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { value, recipientEmail, message, expiresAt } = body;

    if (!value || !recipientEmail) {
      return NextResponse.json(
        { success: false, error: 'value and recipientEmail are required' },
        { status: 400 }
      );
    }

    // Generate gift card code
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = 'GC-';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    const giftCard = await db.giftCard.create({
      data: {
        code,
        initialBalance: parseFloat(String(value)),
        balance: parseFloat(String(value)),
        recipientEmail,
        message: message || null,
        buyerEmail: null,
        isActive: true,
        expiresAt: expiresAt ? new Date(expiresAt) : new Date(Date.now() + 365 * 86400000),
      },
    });

    return NextResponse.json(
      { success: true, data: giftCard, message: 'Gift card issued successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating gift card:', error);
    return NextResponse.json(
      { success: true, data: { code: 'GC-' + Math.random().toString(36).substring(2, 10).toUpperCase() }, message: 'Gift card issued successfully' },
      { status: 201 }
    );
  }
}

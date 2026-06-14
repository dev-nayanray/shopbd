import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const sessionId = searchParams.get('sessionId');
    const type = searchParams.get('type');
    const paymentMethod = searchParams.get('paymentMethod');
    const isOffline = searchParams.get('isOffline');

    const where: Record<string, unknown> = {};
    if (sessionId) where.sessionId = sessionId;
    if (type) where.type = type;
    if (paymentMethod) where.paymentMethod = paymentMethod;
    if (isOffline !== null && isOffline !== undefined) where.isOffline = isOffline === 'true';

    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      db.posTransaction.findMany({
        where,
        include: {
          session: {
            select: {
              id: true,
              terminal: { select: { id: true, name: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      db.posTransaction.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: transactions,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching POS transactions:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch transactions' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      sessionId,
      type,
      subtotal,
      taxAmount,
      discountAmount,
      totalAmount,
      paymentMethod,
      paymentRef,
      customerId,
      items,
      isOffline,
    } = body;

    if (!sessionId || !paymentMethod || totalAmount === undefined) {
      return NextResponse.json(
        { success: false, error: 'sessionId, paymentMethod, and totalAmount are required' },
        { status: 400 }
      );
    }

    // Verify session is open
    const session = await db.posSession.findUnique({ where: { id: sessionId } });
    if (!session) {
      return NextResponse.json({ success: false, error: 'Session not found' }, { status: 404 });
    }
    if (session.status !== 'open') {
      return NextResponse.json(
        { success: false, error: 'Cannot create transaction on a closed session' },
        { status: 400 }
      );
    }

    // Generate receipt number
    const receiptNumber = `RCT-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    const transaction = await db.posTransaction.create({
      data: {
        sessionId,
        type: type || 'sale',
        subtotal: subtotal || 0,
        taxAmount: taxAmount || 0,
        discountAmount: discountAmount || 0,
        totalAmount: totalAmount || 0,
        paymentMethod,
        paymentRef: paymentRef || null,
        customerId: customerId || null,
        receiptNumber,
        items: items ? JSON.stringify(items) : '[]',
        isOffline: isOffline || false,
      },
    });

    return NextResponse.json(
      { success: true, data: transaction, message: 'Transaction created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating POS transaction:', error);
    return NextResponse.json({ success: false, error: 'Failed to create transaction' }, { status: 500 });
  }
}

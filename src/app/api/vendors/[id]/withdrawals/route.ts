import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const status = searchParams.get('status') || '';

    const vendor = await db.vendorProfile.findUnique({ where: { id } });
    if (!vendor) {
      return NextResponse.json({ success: false, error: 'Vendor not found' }, { status: 404 });
    }

    const where: Record<string, unknown> = { vendorId: id };
    if (status) where.status = status;

    const skip = (page - 1) * limit;

    const [withdrawals, total] = await Promise.all([
      db.vendorWithdrawal.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      db.vendorWithdrawal.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: withdrawals,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching vendor withdrawals:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch withdrawals' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { amount, method, accountInfo } = body;

    if (!amount || !method || !accountInfo) {
      return NextResponse.json(
        { success: false, error: 'amount, method, and accountInfo are required' },
        { status: 400 }
      );
    }

    if (!['bank', 'bkash', 'nagad', 'rocket'].includes(method)) {
      return NextResponse.json(
        { success: false, error: 'Invalid withdrawal method' },
        { status: 400 }
      );
    }

    const vendor = await db.vendorProfile.findUnique({ where: { id } });
    if (!vendor) {
      return NextResponse.json({ success: false, error: 'Vendor not found' }, { status: 404 });
    }

    if (vendor.status !== 'approved' && vendor.status !== 'verified') {
      return NextResponse.json(
        { success: false, error: 'Vendor account is not active' },
        { status: 400 }
      );
    }

    if (amount > vendor.balance) {
      return NextResponse.json(
        { success: false, error: 'Insufficient balance' },
        { status: 400 }
      );
    }

    if (amount < 500) {
      return NextResponse.json(
        { success: false, error: 'Minimum withdrawal amount is 500 BDT' },
        { status: 400 }
      );
    }

    const withdrawal = await db.vendorWithdrawal.create({
      data: {
        vendorId: id,
        amount,
        method,
        accountInfo: typeof accountInfo === 'string' ? accountInfo : JSON.stringify(accountInfo),
        status: 'pending',
      },
    });

    // Deduct from vendor balance
    await db.vendorProfile.update({
      where: { id },
      data: { balance: { decrement: amount } },
    });

    return NextResponse.json(
      { success: true, data: withdrawal, message: 'Withdrawal request created' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating withdrawal:', error);
    return NextResponse.json({ success: false, error: 'Failed to create withdrawal request' }, { status: 500 });
  }
}

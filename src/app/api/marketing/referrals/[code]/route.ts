import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;

    const referral = await db.referral.findUnique({
      where: { code },
      include: {
        referrer: { select: { id: true, name: true, email: true } },
        referred: { select: { id: true, name: true, email: true } },
      },
    });

    if (!referral) {
      return NextResponse.json({ success: false, error: 'Referral not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: referral });
  } catch (error) {
    console.error('Error fetching referral:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch referral' }, { status: 500 });
  }
}

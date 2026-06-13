import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const { searchParams } = new URL(request.url);
    const trackClick = searchParams.get('track') === 'true';
    const productId = searchParams.get('productId') || '';
    const ip = searchParams.get('ip') || request.headers.get('x-forwarded-for') || '';
    const userAgent = searchParams.get('userAgent') || request.headers.get('user-agent') || '';

    const affiliate = await db.affiliate.findUnique({
      where: { code },
      include: {
        user: { select: { id: true, name: true, email: true } },
        _count: { select: { clicks: true, commissions: true } },
      },
    });

    if (!affiliate) {
      return NextResponse.json({ success: false, error: 'Affiliate not found' }, { status: 404 });
    }

    if (affiliate.status !== 'active') {
      return NextResponse.json(
        { success: false, error: 'Affiliate account is not active' },
        { status: 400 }
      );
    }

    // Track click if requested
    if (trackClick) {
      await db.affiliateClick.create({
        data: {
          affiliateId: affiliate.id,
          ip: ip || null,
          userAgent: userAgent || null,
          productId: productId || null,
        },
      });

      await db.affiliate.update({
        where: { id: affiliate.id },
        data: { totalClicks: { increment: 1 } },
      });
    }

    return NextResponse.json({ success: true, data: affiliate });
  } catch (error) {
    console.error('Error fetching affiliate:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch affiliate' }, { status: 500 });
  }
}

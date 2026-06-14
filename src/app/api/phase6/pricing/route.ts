import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const plans = await db.pricingPlan.findMany({ orderBy: { sortOrder: 'asc' } });
    const features = await db.featureGate.findMany({ orderBy: { category: 'asc' } });
    const addons = await db.subscriptionAddOn.findMany({ orderBy: { category: 'asc' } });
    const coupons = await db.subscriptionCoupon.findMany({ orderBy: { createdAt: 'desc' } });

    return NextResponse.json({
      plans,
      features,
      addons,
      coupons,
      stats: {
        totalSubscribers: plans.reduce((sum: number, p: any) => sum + (p._count?.subscriptions || 0), 0),
        monthlyRevenue: plans.reduce((sum: number, p: any) => sum + (p.price * (p._count?.subscriptions || 0)), 0),
        activeAddons: addons.filter((a: any) => a.isActive).length,
        activeCoupons: coupons.filter((c: any) => c.isActive).length,
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch pricing data' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { type, data } = body;

    if (type === 'plan') {
      const plan = await db.pricingPlan.create({ data });
      return NextResponse.json(plan, { status: 201 });
    }
    if (type === 'feature') {
      const feature = await db.featureGate.create({ data });
      return NextResponse.json(feature, { status: 201 });
    }
    if (type === 'addon') {
      const addon = await db.subscriptionAddOn.create({ data });
      return NextResponse.json(addon, { status: 201 });
    }
    if (type === 'coupon') {
      const coupon = await db.subscriptionCoupon.create({ data });
      return NextResponse.json(coupon, { status: 201 });
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create pricing resource' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    // Core stats
    const totalCustomers = await db.user.count({ where: { role: 'customer' } });
    const newThisMonth = await db.user.count({ where: { role: 'customer', createdAt: { gte: startOfMonth } } });
    const prevNewCustomers = await db.user.count({ where: { role: 'customer', createdAt: { gte: prevMonthStart, lte: prevMonthEnd } } });

    // Active customers (ordered in last 30 days)
    const activeCustomers = await db.user.count({
      where: { role: 'customer', orders: { some: { createdAt: { gte: thirtyDaysAgo } } } },
    });

    // Retention rate
    const customersWithMultipleOrders = await db.user.count({
      where: { role: 'customer', orders: { some: {} }, NOT: { orders: { every: { id: '' } } } },
    });
    const customersWithOrders = await db.user.count({
      where: { role: 'customer', orders: { some: {} } },
    });
    const retentionRate = customersWithOrders > 0
      ? Math.round((customersWithMultipleOrders / customersWithOrders) * 100)
      : 0;

    // Churn rate (customers with no orders in 90 days who had orders before)
    const ninetyDaysAgo = new Date(now);
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
    const churnedCustomers = await db.user.count({
      where: {
        role: 'customer',
        orders: { some: { createdAt: { lt: ninetyDaysAgo } } },
        NOT: { orders: { some: { createdAt: { gte: ninetyDaysAgo } } } },
      },
    });
    const churnRate = customersWithOrders > 0
      ? Math.round((churnedCustomers / customersWithOrders) * 100)
      : 0;

    // Customer growth chart (6 months)
    const customerGrowth: { month: string; total: number; new: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const mStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
      const mLabel = mStart.toLocaleDateString('en-US', { month: 'short' });
      const newC = await db.user.count({ where: { role: 'customer', createdAt: { gte: mStart, lte: mEnd } } });
      const totalC = await db.user.count({ where: { role: 'customer', createdAt: { lte: mEnd } } });
      customerGrowth.push({ month: mLabel, total: totalC, new: newC });
    }

    // Top spenders
    const topSpendersRaw = await db.order.groupBy({
      by: ['userId'],
      _sum: { totalAmount: true },
      _count: true,
      orderBy: { _sum: { totalAmount: 'desc' } },
      take: 10,
    });

    const topSpenders = await Promise.all(
      topSpendersRaw.map(async (item) => {
        const user = await db.user.findUnique({
          where: { id: item.userId },
          select: { id: true, name: true, email: true, avatar: true },
        });
        return {
          ...user,
          totalSpent: item._sum.totalAmount || 0,
          ordersCount: item._count,
        };
      })
    );

    // Group distribution
    const groups = await db.customerGroup.findMany({
      include: { _count: { select: { members: true } } },
    });
    const groupDistribution = groups.map((g) => ({
      name: g.name,
      value: g._count.members,
      color: g.color,
    }));

    // Lifetime value distribution
    const allCustomerSpending = await db.order.groupBy({
      by: ['userId'],
      _sum: { totalAmount: true },
    });

    const ltvRanges = [
      { range: '৳0-5K', min: 0, max: 5000 },
      { range: '৳5K-20K', min: 5000, max: 20000 },
      { range: '৳20K-50K', min: 20000, max: 50000 },
      { range: '৳50K-100K', min: 50000, max: 100000 },
      { range: '৳100K+', min: 100000, max: Infinity },
    ];

    const ltvDistribution = ltvRanges.map((range) => ({
      range: range.range,
      count: allCustomerSpending.filter(
        (c) => (c._sum.totalAmount || 0) >= range.min && (c._sum.totalAmount || 0) < range.max
      ).length,
    }));

    // Purchase frequency
    const frequencyRanges = [
      { range: '1 order', min: 1, max: 1 },
      { range: '2-3 orders', min: 2, max: 3 },
      { range: '4-6 orders', min: 4, max: 6 },
      { range: '7-10 orders', min: 7, max: 10 },
      { range: '10+ orders', min: 11, max: Infinity },
    ];

    const orderFrequency = frequencyRanges.map((range) => ({
      range: range.range,
      count: allCustomerSpending.filter((c) => c._count >= range.min && c._count <= range.max).length,
    }));

    // Segments
    const segments = {
      highValue: allCustomerSpending.filter((c) => (c._sum.totalAmount || 0) >= 50000).length,
      atRisk: churnedCustomers,
      newCustomers: newThisMonth,
      churning: await db.user.count({
        where: {
          role: 'customer',
          orders: { some: { createdAt: { gte: ninetyDaysAgo, lt: thirtyDaysAgo } } },
          NOT: { orders: { some: { createdAt: { gte: thirtyDaysAgo } } } },
        },
      }),
    };

    // Loyalty summary
    const loyaltySummary = await db.user.aggregate({
      where: { role: 'customer', loyaltyPoints: { gt: 0 } },
      _sum: { loyaltyPoints: true },
      _avg: { loyaltyPoints: true },
      _max: { loyaltyPoints: true },
      _count: true,
    });

    // Referral summary
    const referralSummary = await db.referral.aggregate({
      _count: true,
      _sum: { rewardAmount: true },
    });
    const completedReferrals = await db.referral.count({ where: { status: 'completed' } });

    return NextResponse.json({
      stats: {
        totalCustomers,
        newThisMonth,
        activeCustomers,
        retentionRate,
        churnRate,
        prevNewCustomers,
        growthPercent: prevNewCustomers > 0
          ? Math.round(((newThisMonth - prevNewCustomers) / prevNewCustomers) * 100)
          : 0,
      },
      customerGrowth,
      topSpenders,
      groupDistribution,
      ltvDistribution,
      orderFrequency,
      segments,
      loyalty: {
        totalPoints: loyaltySummary._sum.loyaltyPoints || 0,
        avgPoints: Math.round(loyaltySummary._avg.loyaltyPoints || 0),
        maxPoints: loyaltySummary._max.loyaltyPoints || 0,
        membersWithPoints: loyaltySummary._count,
      },
      referrals: {
        total: referralSummary._count,
        completed: completedReferrals,
        totalRewards: referralSummary._sum.rewardAmount || 0,
      },
    });
  } catch (error) {
    console.error('Error fetching customer analytics:', error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}

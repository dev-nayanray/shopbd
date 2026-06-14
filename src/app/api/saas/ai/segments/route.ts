import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: unknown = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest) {
  try {
    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');

    const where: Record<string, unknown> = {};
    if (tenantId) where.tenantId = tenantId;

    const segments = await db.customerSegment.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    const enriched = segments.map(s => ({
      ...s,
      criteria: parseJsonField(s.criteria, {}),
    }));

    return NextResponse.json({ success: true, data: enriched });
  } catch (error) {
    console.error('Error listing customer segments:', error);
    return NextResponse.json({ success: false, error: 'Failed to list customer segments' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');
    const body = await request.json();
    const { name, description, criteria, type, generateUsingAI } = body;

    // If AI generation is requested
    if (generateUsingAI) {
      // Get user statistics for AI segmentation
      const users = await db.user.findMany({
        where: { role: 'customer', status: 'active' },
        include: {
          orders: {
            select: { totalAmount: true, status: true, createdAt: true },
            orderBy: { createdAt: 'desc' },
            take: 5,
          },
        },
        take: 500,
      });

      const userStats = users.map(u => {
        const totalSpent = u.orders.filter(o => o.status === 'completed').reduce((sum, o) => sum + o.totalAmount, 0);
        const orderCount = u.orders.filter(o => o.status === 'completed').length;
        const lastOrderDate = u.orders.length > 0 ? u.orders[0].createdAt : null;
        const daysSinceLastOrder = lastOrderDate
          ? Math.floor((Date.now() - new Date(lastOrderDate).getTime()) / 86400000)
          : null;
        return {
          totalSpent,
          orderCount,
          avgOrderValue: orderCount > 0 ? totalSpent / orderCount : 0,
          daysSinceLastOrder,
          loyaltyPoints: u.loyaltyPoints,
        };
      });

      const prompt = `You are an AI customer segmentation engine for an e-commerce platform. Based on the customer data, generate meaningful customer segments.

Customer Data Summary (${users.length} customers):
${userStats.slice(0, 50).map((s, i) => `User ${i + 1}: Spent=${s.totalSpent.toFixed(0)}, Orders=${s.orderCount}, AvgOrderValue=${s.avgOrderValue.toFixed(0)}, DaysSinceLastOrder=${s.daysSinceLastOrder}, LoyaltyPoints=${s.loyaltyPoints}`).join('\n')}

Aggregated Stats:
- Total Customers: ${userStats.length}
- Average Total Spent: ${(userStats.reduce((s, u) => s + u.totalSpent, 0) / userStats.length).toFixed(0)}
- Average Orders: ${(userStats.reduce((s, u) => s + u.orderCount, 0) / userStats.length).toFixed(1)}

Generate 4-6 customer segments. Return ONLY a JSON array of objects:
[{
  "name": "Segment Name",
  "description": "Description of the segment",
  "criteria": {"field": "operator": "value"},
  "estimatedCount": <number>
}]

Valid operators: gt, gte, lt, lte, eq, between
Valid fields: totalSpent, orderCount, avgOrderValue, daysSinceLastOrder, loyaltyPoints`;

      const zai = await ZAI.create();
      const response = await zai.chat.completions.create({
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
      });

      let aiSegments;
      try {
        const content = response.choices?.[0]?.message?.content || '[]';
        const jsonMatch = content.match(/\[[\s\S]*\]/);
        aiSegments = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
      } catch {
        aiSegments = [];
      }

      // Create segments in DB
      const createdSegments: Record<string, unknown>[] = [];
      for (const seg of aiSegments) {
        // Count matching users
        const matchingUsers = userStats.filter(u => {
          try {
            return Object.entries(seg.criteria).every(([field, condition]) => {
              const userVal = u[field as keyof typeof u];
              if (typeof condition === 'object' && condition !== null) {
                const cond = condition as Record<string, unknown>;
                if (cond.gt !== undefined && typeof userVal === 'number') return userVal > (cond.gt as number);
                if (cond.gte !== undefined && typeof userVal === 'number') return userVal >= (cond.gte as number);
                if (cond.lt !== undefined && typeof userVal === 'number') return userVal < (cond.lt as number);
                if (cond.lte !== undefined && typeof userVal === 'number') return userVal <= (cond.lte as number);
                if (cond.eq !== undefined) return userVal === cond.eq;
              }
              return true;
            });
          } catch { return true; }
        });

        const segment = await db.customerSegment.create({
          data: {
            tenantId: tenantId || null,
            name: seg.name,
            description: seg.description || null,
            type: 'auto',
            criteria: JSON.stringify(seg.criteria),
            customerCount: matchingUsers.length,
          },
        });

        createdSegments.push({
          ...segment,
          criteria: parseJsonField(segment.criteria, {}),
        });
      }

      return NextResponse.json({ success: true, data: createdSegments }, { status: 201 });
    }

    // Manual segment creation
    if (!name) {
      return NextResponse.json({ success: false, error: 'name is required' }, { status: 400 });
    }

    // Count matching users based on criteria
    let customerCount = 0;
    if (criteria) {
      const allUsers = await db.user.findMany({
        where: { role: 'customer' },
        include: {
          orders: { select: { totalAmount: true, status: true } },
        },
      });

      customerCount = allUsers.filter(u => {
        const totalSpent = u.orders.filter(o => o.status === 'completed').reduce((sum, o) => sum + o.totalAmount, 0);
        try {
          return Object.entries(criteria).every(([field, condition]) => {
            let userVal: number;
            if (field === 'totalSpent') userVal = totalSpent;
            else if (field === 'orderCount') userVal = u.orders.length;
            else if (field === 'loyaltyPoints') userVal = u.loyaltyPoints;
            else return true;

            if (typeof condition === 'object' && condition !== null) {
              const cond = condition as Record<string, unknown>;
              if (cond.gt !== undefined) return userVal > (cond.gt as number);
              if (cond.gte !== undefined) return userVal >= (cond.gte as number);
              if (cond.lt !== undefined) return userVal < (cond.lt as number);
              if (cond.lte !== undefined) return userVal <= (cond.lte as number);
            }
            return true;
          });
        } catch { return true; }
      }).length;
    }

    const segment = await db.customerSegment.create({
      data: {
        tenantId: tenantId || null,
        name,
        description: description || null,
        type: type || 'manual',
        criteria: JSON.stringify(criteria || {}),
        customerCount,
      },
    });

    return NextResponse.json({
      success: true,
      data: { ...segment, criteria: parseJsonField(segment.criteria, {}) },
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating customer segment:', error);
    return NextResponse.json({ success: false, error: 'Failed to create customer segment' }, { status: 500 });
  }
}

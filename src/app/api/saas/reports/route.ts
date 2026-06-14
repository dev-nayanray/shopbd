import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId');
    const type = searchParams.get('type');
    const active = searchParams.get('active');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: Record<string, unknown> = {};
    if (tenantId) where.tenantId = tenantId;
    if (type) where.type = type;
    if (active === 'true') where.isActive = true;

    const skip = (page - 1) * limit;
    const [reports, total] = await Promise.all([
      db.report.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      db.report.count({ where }),
    ]);

    const enriched = reports.map(r => ({
      ...r,
      recipients: parseJsonField(r.recipients, []),
      parameters: parseJsonField(r.parameters, {}),
    }));

    return NextResponse.json({
      success: true,
      data: enriched,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error listing reports:', error);
    return NextResponse.json({ success: false, error: 'Failed to list reports' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');
    const body = await request.json();
    const { name, type, format, schedule, recipients, parameters, isActive } = body;

    if (!name || !type) {
      return NextResponse.json({ success: false, error: 'name and type are required' }, { status: 400 });
    }

    const validTypes = ['sales', 'inventory', 'customer', 'vendor', 'financial'];
    if (!validTypes.includes(type)) {
      return NextResponse.json({ success: false, error: `type must be one of: ${validTypes.join(', ')}` }, { status: 400 });
    }

    // Generate report data immediately
    let reportData: Record<string, unknown> = {};
    const now = new Date();

    switch (type) {
      case 'sales': {
        const [totalRevenue, totalOrders, avgOrder] = await Promise.all([
          db.order.aggregate({ _sum: { totalAmount: true }, where: { status: { in: ['completed', 'delivered'] } } }),
          db.order.count({ where: { status: { in: ['completed', 'delivered'] } } }),
          db.order.aggregate({ _avg: { totalAmount: true }, where: { status: { in: ['completed', 'delivered'] } } }),
        ]);
        reportData = {
          totalRevenue: totalRevenue._sum.totalAmount || 0,
          totalOrders,
          avgOrderValue: avgOrder._avg.totalAmount || 0,
          generatedAt: now,
        };
        break;
      }
      case 'inventory': {
        const [totalProducts, lowStock, outOfStock] = await Promise.all([
          db.product.count({ where: { isActive: true } }),
          db.product.count({ where: { isActive: true, stock: { lte: 10 } } }),
          db.product.count({ where: { isActive: true, stock: 0 } }),
        ]);
        reportData = { totalProducts, lowStock, outOfStock, generatedAt: now };
        break;
      }
      case 'customer': {
        const [totalUsers, newUsers] = await Promise.all([
          db.user.count(),
          db.user.count({ where: { createdAt: { gte: new Date(now.getTime() - 30 * 86400000) } } }),
        ]);
        reportData = { totalUsers, newUsersLast30Days: newUsers, generatedAt: now };
        break;
      }
      case 'vendor': {
        const [totalVendors, activeVendors] = await Promise.all([
          db.vendorProfile.count(),
          db.vendorProfile.count({ where: { status: 'approved' } }),
        ]);
        reportData = { totalVendors, activeVendors, generatedAt: now };
        break;
      }
      case 'financial': {
        const [revenue, refunds, pendingPayments] = await Promise.all([
          db.order.aggregate({ _sum: { totalAmount: true }, where: { status: { in: ['completed', 'delivered'] }, paymentStatus: 'paid' } }),
          db.refund.aggregate({ _sum: { amount: true }, where: { status: 'processed' } }),
          db.order.count({ where: { paymentStatus: 'pending' } }),
        ]);
        reportData = {
          totalRevenue: revenue._sum.totalAmount || 0,
          totalRefunds: refunds._sum.amount || 0,
          pendingPayments,
          generatedAt: now,
        };
        break;
      }
    }

    const report = await db.report.create({
      data: {
        tenantId: tenantId || null,
        name,
        type,
        format: format || 'pdf',
        schedule: schedule || null,
        recipients: JSON.stringify(recipients || []),
        parameters: JSON.stringify(parameters || {}),
        isActive: isActive !== undefined ? isActive : true,
        lastGeneratedAt: now,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        ...report,
        recipients: parseJsonField(report.recipients, []),
        parameters: parseJsonField(report.parameters, {}),
        reportData,
      },
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating report:', error);
    return NextResponse.json({ success: false, error: 'Failed to create report' }, { status: 500 });
  }
}

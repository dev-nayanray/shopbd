import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const report = await db.report.findUnique({ where: { id } });

    if (!report) {
      return NextResponse.json({ success: false, error: 'Report not found' }, { status: 404 });
    }

    // Regenerate report data on demand
    let reportData: Record<string, unknown> = {};
    const now = new Date();

    switch (report.type) {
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
        };
        break;
      }
      case 'inventory': {
        const [totalProducts, lowStock, outOfStock] = await Promise.all([
          db.product.count({ where: { isActive: true } }),
          db.product.count({ where: { isActive: true, stock: { lte: 10 } } }),
          db.product.count({ where: { isActive: true, stock: 0 } }),
        ]);
        reportData = { totalProducts, lowStock, outOfStock };
        break;
      }
      case 'customer': {
        const [totalUsers, newUsers] = await Promise.all([
          db.user.count(),
          db.user.count({ where: { createdAt: { gte: new Date(now.getTime() - 30 * 86400000) } } }),
        ]);
        reportData = { totalUsers, newUsersLast30Days: newUsers };
        break;
      }
      case 'vendor': {
        const [totalVendors, activeVendors] = await Promise.all([
          db.vendorProfile.count(),
          db.vendorProfile.count({ where: { status: 'approved' } }),
        ]);
        reportData = { totalVendors, activeVendors };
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
        };
        break;
      }
    }

    // Update lastGeneratedAt
    await db.report.update({
      where: { id },
      data: { lastGeneratedAt: now },
    });

    return NextResponse.json({
      success: true,
      data: {
        ...report,
        recipients: parseJsonField(report.recipients, []),
        parameters: parseJsonField(report.parameters, {}),
        reportData,
        generatedAt: now,
        downloadUrl: report.fileUrl,
      },
    });
  } catch (error) {
    console.error('Error fetching report:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch report' }, { status: 500 });
  }
}

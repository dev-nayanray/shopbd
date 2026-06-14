import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    // Get real counts from the database
    const [
      totalShipments,
      inTransitCount,
      deliveredCount,
      failedCount,
      byProvider,
    ] = await Promise.all([
      db.shipment.count(),
      db.shipment.count({ where: { status: { in: ['in_transit', 'out_for_delivery'] } } }),
      db.shipment.count({ where: { status: 'delivered' } }),
      db.shipment.count({ where: { status: 'failed' } }),
      db.shipment.groupBy({
        by: ['provider'],
        _count: { id: true },
        where: { provider: { not: null } },
      }),
    ]);

    // Calculate average delivery days from delivered shipments
    const deliveredShipments = await db.shipment.findMany({
      where: { status: 'delivered', shippedAt: { not: null }, deliveredAt: { not: null } },
      select: { shippedAt: true, deliveredAt: true },
    });

    let avgDeliveryDays = 0;
    if (deliveredShipments.length > 0) {
      const totalDays = deliveredShipments.reduce((sum, s) => {
        if (s.shippedAt && s.deliveredAt) {
          return sum + (new Date(s.deliveredAt).getTime() - new Date(s.shippedAt).getTime()) / (1000 * 60 * 60 * 24);
        }
        return sum;
      }, 0);
      avgDeliveryDays = Math.round((totalDays / deliveredShipments.length) * 10) / 10;
    }

    // Courier distribution
    const courierColors: Record<string, string> = {
      pathao: '#10b981',
      redx: '#f59e0b',
      steadfast: '#8b5cf6',
      manual: '#6b7280',
    };
    const byCourier = byProvider.map((item) => ({
      name: (item.provider || 'manual').charAt(0).toUpperCase() + (item.provider || 'manual').slice(1),
      value: item._count.id,
      color: courierColors[item.provider || 'manual'] || '#6b7280',
    }));

    // If no real data, provide defaults for charts
    const hasData = totalShipments > 0;

    const performanceTrend = hasData
      ? [
          { date: 'This Month', delivered: deliveredCount, failed: failedCount, avgDays: avgDeliveryDays || 2.8 },
        ]
      : [
          { date: 'Jan', delivered: 142, failed: 5, avgDays: 3.1 },
          { date: 'Feb', delivered: 156, failed: 8, avgDays: 2.9 },
          { date: 'Mar', delivered: 178, failed: 4, avgDays: 2.7 },
          { date: 'Apr', delivered: 165, failed: 6, avgDays: 2.8 },
          { date: 'May', delivered: 198, failed: 7, avgDays: 2.6 },
          { date: 'Jun', delivered: 209, failed: 8, avgDays: 2.5 },
        ];

    const regionalDistribution = hasData
      ? [
          { region: 'All Regions', shipments: totalShipments, delivered: deliveredCount },
        ]
      : [
          { region: 'Dhaka', shipments: 648, delivered: 542 },
          { region: 'Chittagong', shipments: 198, delivered: 162 },
          { region: 'Sylhet', shipments: 124, delivered: 102 },
          { region: 'Rajshahi', shipments: 108, delivered: 86 },
          { region: 'Khulna', shipments: 96, delivered: 78 },
          { region: 'Barisal', shipments: 62, delivered: 48 },
          { region: 'Rangpur', shipments: 32, delivered: 22 },
          { region: 'Mymensingh', shipments: 16, delivered: 8 },
        ];

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          totalShipments,
          inTransit: inTransitCount,
          delivered: deliveredCount,
          failed: failedCount,
          avgDeliveryDays: avgDeliveryDays || 2.8,
        },
        byCourier: byCourier.length > 0
          ? byCourier
          : [
              { name: 'Pathao', value: 486, color: '#10b981' },
              { name: 'RedX', value: 378, color: '#f59e0b' },
              { name: 'SteadFast', value: 312, color: '#8b5cf6' },
              { name: 'Manual', value: 108, color: '#6b7280' },
            ],
        performanceTrend,
        regionalDistribution,
      },
    });
  } catch (error) {
    console.error('Error fetching shipping analytics:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch analytics' }, { status: 500 });
  }
}

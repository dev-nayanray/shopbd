import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, productId, periodDays } = body;

    const forecastType = type || 'sales'; // sales, inventory
    const forecastDays = periodDays || 30;

    if (forecastType === 'inventory' && !productId) {
      return NextResponse.json({ success: false, error: 'productId is required for inventory forecast' }, { status: 400 });
    }

    // Gather historical data
    const days = Math.max(forecastDays * 3, 90);
    const cutoffDate = new Date(Date.now() - days * 86400000);

    if (forecastType === 'sales') {
      // Get sales data grouped by day
      const orders = await db.order.findMany({
        where: {
          status: { in: ['completed', 'delivered'] },
          createdAt: { gte: cutoffDate },
        },
        select: { totalAmount: true, createdAt: true, items: { select: { quantity: true } } },
        orderBy: { createdAt: 'asc' },
      });

      const dailyData: Record<string, { revenue: number; orders: number; items: number }> = {};
      for (const order of orders) {
        const day = new Date(order.createdAt).toISOString().split('T')[0];
        if (!dailyData[day]) dailyData[day] = { revenue: 0, orders: 0, items: 0 };
        dailyData[day].revenue += order.totalAmount;
        dailyData[day].orders += 1;
        dailyData[day].items += order.items.reduce((sum, i) => sum + i.quantity, 0);
      }

      const historicalData = Object.entries(dailyData)
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-60)
        .map(([date, data]) => ({ date, ...data }));

      // Get product stats
      const [totalProducts, activeProducts] = await Promise.all([
        db.product.count(),
        db.product.count({ where: { isActive: true } }),
      ]);

      const prompt = `You are an AI sales forecasting engine for an e-commerce platform. Based on historical sales data, generate a sales forecast.

Historical Daily Sales Data (last ${historicalData.length} days):
${historicalData.map(d => `${d.date}: Revenue=${d.revenue.toFixed(0)}, Orders=${d.orders}, Items=${d.items}`).join('\n')}

Platform Stats:
- Total Products: ${totalProducts}
- Active Products: ${activeProducts}

Forecast Period: Next ${forecastDays} days

Generate a sales forecast. Return ONLY a JSON object:
{
  "forecast": [{"date": "YYYY-MM-DD", "predictedRevenue": <number>, "predictedOrders": <number>, "confidence": <0-1>}],
  "summary": {
    "totalPredictedRevenue": <number>,
    "totalPredictedOrders": <number>,
    "avgDailyRevenue": <number>,
    "trend": "<up|down|stable>",
    "growthRate": <percentage>
  },
  "insights": ["<insight1>", "<insight2>", "<insight3>"],
  "riskFactors": ["<risk1>", "<risk2>"]
}

Generate daily predictions for the next ${forecastDays} days starting from tomorrow.`;

      const zai = await ZAI.create();
      const response = await zai.chat.completions.create({
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2,
      });

      let forecast;
      try {
        const content = response.choices?.[0]?.message?.content || '{}';
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        forecast = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
      } catch {
        forecast = {};
      }

      return NextResponse.json({
        success: true,
        data: {
          type: 'sales',
          periodDays: forecastDays,
          historicalDataPoints: historicalData.length,
          ...forecast,
        },
      });
    }

    // Inventory forecast
    if (productId) {
      const product = await db.product.findUnique({
        where: { id: productId },
        include: {
          orderItems: {
            where: { createdAt: { gte: cutoffDate } },
            select: { quantity: true, createdAt: true },
            orderBy: { createdAt: 'asc' },
          },
          inventoryLogs: {
            where: { createdAt: { gte: cutoffDate } },
            select: { type: true, quantity: true, createdAt: true },
            orderBy: { createdAt: 'desc' },
            take: 30,
          },
        },
      });

      if (!product) {
        return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
      }

      // Calculate daily sales velocity
      const dailySales: Record<string, number> = {};
      for (const item of product.orderItems) {
        const day = new Date(item.createdAt).toISOString().split('T')[0];
        dailySales[day] = (dailySales[day] || 0) + item.quantity;
      }

      const salesDays = Object.keys(dailySales).length;
      const totalSold = Object.values(dailySales).reduce((sum, v) => sum + v, 0);
      const avgDailySales = salesDays > 0 ? totalSold / salesDays : 0;

      const daysUntilStockout = avgDailySales > 0 ? Math.floor(product.stock / avgDailySales) : Infinity;
      const reorderPoint = Math.ceil(avgDailySales * 14);
      const reorderQuantity = Math.ceil(avgDailySales * 30);

      const prompt = `You are an AI inventory forecasting engine. Based on the product and sales data, generate an inventory forecast.

Product: ${product.name}
Current Stock: ${product.stock}
Low Stock Threshold: ${product.lowStockThreshold}
Average Daily Sales: ${avgDailySales.toFixed(1)}
Days of Sales Data: ${salesDays}
Total Sold in Period: ${totalSold}
Days Until Stockout: ${daysUntilStockout === Infinity ? 'N/A' : daysUntilStockout}

Recent Daily Sales:
${Object.entries(dailySales).sort(([a], [b]) => a.localeCompare(b)).slice(-14).map(([d, q]) => `${d}: ${q} units`).join('\n')}

Forecast Period: Next ${forecastDays} days

Generate an inventory forecast. Return ONLY a JSON object:
{
  "forecast": [{"date": "YYYY-MM-DD", "predictedStock": <number>, "predictedSales": <number>}],
  "summary": {
    "currentStock": ${product.stock},
    "avgDailySales": ${avgDailySales.toFixed(1)},
    "daysUntilStockout": ${daysUntilStockout === Infinity ? null : daysUntilStockout},
    "reorderPoint": ${reorderPoint},
    "reorderQuantity": ${reorderQuantity},
    "needsReorder": ${product.stock <= reorderPoint},
    "stockoutRisk": "<high|medium|low>"
  },
  "recommendations": ["<rec1>", "<rec2>"]
}`;

      const zai = await ZAI.create();
      const response = await zai.chat.completions.create({
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2,
      });

      let forecast;
      try {
        const content = response.choices?.[0]?.message?.content || '{}';
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        forecast = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
      } catch {
        forecast = {};
      }

      return NextResponse.json({
        success: true,
        data: {
          type: 'inventory',
          productId,
          periodDays: forecastDays,
          ...forecast,
        },
      });
    }

    return NextResponse.json({ success: false, error: 'Invalid forecast request' }, { status: 400 });
  } catch (error) {
    console.error('Error generating forecast:', error);
    return NextResponse.json({ success: false, error: 'Failed to generate forecast' }, { status: 500 });
  }
}

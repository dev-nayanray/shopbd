import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, period, userId } = body;

    if (!productId) {
      return NextResponse.json(
        { success: false, error: 'productId is required' },
        { status: 400 }
      );
    }

    const forecastPeriod = period || 30; // days

    // Fetch historical order data for this product
    const orderItems = await db.orderItem.findMany({
      where: { productId },
      include: {
        order: {
          select: {
            createdAt: true,
            status: true,
          },
        },
      },
      orderBy: { order: { createdAt: 'asc' } },
    });

    // Group sales by day/week for the last 90 days
    const now = new Date();
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

    const recentItems = orderItems.filter(
      (item) => new Date(item.order.createdAt) >= ninetyDaysAgo
    );

    // Create daily sales summary
    const dailySales: Record<string, { quantity: number; revenue: number }> = {};
    for (const item of recentItems) {
      const date = new Date(item.order.createdAt).toISOString().split('T')[0];
      if (!dailySales[date]) {
        dailySales[date] = { quantity: 0, revenue: 0 };
      }
      dailySales[date].quantity += item.quantity;
      dailySales[date].revenue += item.totalPrice;
    }

    const totalSold = recentItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalRevenue = recentItems.reduce((sum, item) => sum + item.totalPrice, 0);
    const avgDailySales = totalSold / 90;
    const avgDailyRevenue = totalRevenue / 90;

    // Get product details
    const product = await db.product.findUnique({
      where: { id: productId },
      select: { name: true, stock: true, price: true },
    });

    if (!product) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    const zai = await ZAI.create();

    const salesSummary = Object.entries(dailySales)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, data]) => `${date}: ${data.quantity} units, ${data.revenue} BDT`)
      .join('\n');

    const prompt = `Based on the following historical sales data for "${product.name}", forecast sales for the next ${forecastPeriod} days:

Product: ${product.name}
Current Stock: ${product.stock}
Price: ${product.price} BDT
Average Daily Sales: ${avgDailySales.toFixed(2)} units
Average Daily Revenue: ${avgDailyRevenue.toFixed(2)} BDT

Recent Daily Sales (last 90 days):
${salesSummary || 'No recent sales data'}

Provide a sales forecast including:
1. Projected total units sold
2. Projected total revenue
3. Peak sales periods
4. Stock depletion estimate (days until out of stock)
5. Confidence level
6. Recommendations

Respond in JSON format:
{
  "projectedUnits": number,
  "projectedRevenue": number,
  "dailyForecast": [{ "date": "YYYY-MM-DD", "units": number, "revenue": number }],
  "stockDepletionDays": number,
  "confidenceLevel": "high/medium/low",
  "recommendations": ["rec1", "rec2"],
  "trend": "increasing/stable/decreasing"
}`;

    const response = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are a sales forecasting expert for e-commerce. Provide data-driven forecasts based on historical patterns. Be conservative in estimates.',
        },
        { role: 'user', content: prompt },
      ],
    });

    let result;
    try {
      const content = response.choices?.[0]?.message?.content || '';
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      } else {
        // Fallback: simple linear projection
        result = {
          projectedUnits: Math.round(avgDailySales * forecastPeriod),
          projectedRevenue: Math.round(avgDailyRevenue * forecastPeriod),
          stockDepletionDays: avgDailySales > 0 ? Math.round(product.stock / avgDailySales) : 999,
          confidenceLevel: recentItems.length > 30 ? 'medium' : 'low',
          trend: 'stable',
          recommendations: ['Increase stock if depletion is under 30 days'],
        };
      }
    } catch {
      result = {
        projectedUnits: Math.round(avgDailySales * forecastPeriod),
        projectedRevenue: Math.round(avgDailyRevenue * forecastPeriod),
        stockDepletionDays: avgDailySales > 0 ? Math.round(product.stock / avgDailySales) : 999,
        confidenceLevel: 'low',
        trend: 'stable',
      };
    }

    // Log the generation
    await db.aiGenerationLog.create({
      data: {
        userId: userId || null,
        type: 'sales_forecast',
        input: JSON.stringify({
          productId,
          period: forecastPeriod,
          historicalDataPoints: Object.keys(dailySales).length,
          avgDailySales,
        }),
        output: JSON.stringify(result),
        model: response.model || 'z-ai',
        tokensUsed: response.usage?.total_tokens || null,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        ...result,
        currentStock: product.stock,
        historicalAvgDailySales: Math.round(avgDailySales * 100) / 100,
        historicalAvgDailyRevenue: Math.round(avgDailyRevenue * 100) / 100,
        dataPoints: Object.keys(dailySales).length,
      },
      meta: {
        model: response.model || 'z-ai',
        tokensUsed: response.usage?.total_tokens || 0,
      },
    });
  } catch (error) {
    console.error('Error forecasting sales:', error);
    return NextResponse.json({ success: false, error: 'Failed to forecast sales' }, { status: 500 });
  }
}

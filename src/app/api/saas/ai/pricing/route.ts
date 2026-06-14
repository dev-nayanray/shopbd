import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, strategy, competitorPrices, marketFactors } = body;

    if (!productId) {
      return NextResponse.json({ success: false, error: 'productId is required' }, { status: 400 });
    }

    const product = await db.product.findUnique({
      where: { id: productId },
      include: {
        category: { select: { name: true } },
        brand: { select: { name: true } },
        reviews: { select: { rating: true } },
        orderItems: {
          select: { quantity: true, createdAt: true },
          orderBy: { createdAt: 'desc' },
          take: 100,
        },
      },
    });

    if (!product) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 });
    }

    const avgRating = product.reviews.length > 0
      ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
      : 0;

    // Calculate demand metrics
    const last30Days = new Date(Date.now() - 30 * 86400000);
    const recentSales = product.orderItems.filter(oi => new Date(oi.createdAt) >= last30Days);
    const totalRecentSales = recentSales.reduce((sum, oi) => sum + oi.quantity, 0);

    // Get dynamic pricing rules
    const pricingRules = await db.dynamicPricingRule.findMany({
      where: { isActive: true },
      orderBy: { priority: 'desc' },
    });

    const prompt = `You are an AI pricing engine for an e-commerce platform. Analyze the product and market data to suggest optimal pricing.

Product Details:
- Name: ${product.name}
- Category: ${product.category?.name || 'Unknown'}
- Brand: ${product.brand?.name || 'Unknown'}
- Current Price: ${product.price}
- Compare Price: ${product.comparePrice || 'N/A'}
- Cost Price: ${product.costPrice || 'N/A'}
- Stock Level: ${product.stock}
- Average Rating: ${avgRating.toFixed(1)} (${product.reviews.length} reviews)
- Sales Last 30 Days: ${totalRecentSales} units
- Is Featured: ${product.isFeatured}
- Is Best Seller: ${product.isBestSeller}

${competitorPrices ? `Competitor Prices:\n${competitorPrices.map((c: { name: string; price: number }) => `- ${c.name}: ${c.price}`).join('\n')}` : 'No competitor price data available.'}

${marketFactors ? `Market Factors:\n${JSON.stringify(marketFactors, null, 2)}` : 'No additional market factors.'}

Pricing Strategy: ${strategy || 'balanced'} (options: aggressive, balanced, conservative, premium)

Dynamic Pricing Rules Applied:
${pricingRules.map(r => `- ${r.name}: ${r.condition} -> ${r.adjustment}`).join('\n') || 'No custom pricing rules.'}

Based on all the data, suggest an optimal price. Return ONLY a JSON object with:
{
  "suggestedPrice": <number>,
  "minPrice": <number>,
  "maxPrice": <number>,
  "confidence": <0-1>,
  "reasoning": "<brief explanation>",
  "factors": [{"name": "<factor>", "impact": "<positive|negative|neutral>", "weight": <0-1>}],
  "priceHistory": {"trend": "<up|down|stable>", "volatility": "<high|medium|low>"},
  "recommendation": "<increase|decrease|maintain>"
}`;

    const zai = await ZAI.create();
    const response = await zai.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
    });

    let pricingSuggestion;
    try {
      const content = response.choices?.[0]?.message?.content || '{}';
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      pricingSuggestion = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    } catch {
      pricingSuggestion = {};
    }

    // Apply dynamic pricing rules
    let adjustedPrice = pricingSuggestion.suggestedPrice || product.price;
    for (const rule of pricingRules) {
      try {
        const adjustment = JSON.parse(rule.adjustment);
        if (adjustment.type === 'percent') {
          adjustedPrice = adjustedPrice * (1 + adjustment.value / 100);
        } else if (adjustment.type === 'fixed') {
          adjustedPrice = adjustedPrice + adjustment.value;
        }
      } catch {}
    }

    return NextResponse.json({
      success: true,
      data: {
        productId: product.id,
        currentPrice: product.price,
        ...pricingSuggestion,
        adjustedPrice: Math.round(adjustedPrice * 100) / 100,
        pricingRulesApplied: pricingRules.map(r => r.name),
      },
    });
  } catch (error) {
    console.error('Error generating pricing suggestion:', error);
    return NextResponse.json({ success: false, error: 'Failed to generate pricing suggestion' }, { status: 500 });
  }
}

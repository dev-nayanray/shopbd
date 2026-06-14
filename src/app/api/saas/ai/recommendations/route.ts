import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, productId, type, limit } = body;

    if (!userId) {
      return NextResponse.json({ success: false, error: 'userId is required' }, { status: 400 });
    }

    const recommendationType = type || 'personalized';
    const recommendationLimit = limit || 10;

    // Get user's order history
    const userOrders = await db.order.findMany({
      where: { userId, status: { in: ['completed', 'delivered'] } },
      include: { items: { include: { product: { select: { id: true, name: true, categoryId: true, tags: true, price: true } } } } },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    const purchasedProductIds = new Set<string>();
    const purchasedCategories = new Set<string>();
    const purchaseHistory: { name: string; category: string; price: number }[] = [];

    for (const order of userOrders) {
      for (const item of order.items) {
        purchasedProductIds.add(item.productId);
        if (item.product.categoryId) purchasedCategories.add(item.product.categoryId);
        purchaseHistory.push({
          name: item.productName,
          category: item.product.categoryId || 'unknown',
          price: item.product.price,
        });
      }
    }

    // Get user's wishlist
    const wishlistItems = await db.wishlistItem.findMany({
      where: { userId },
      include: { product: { select: { id: true, name: true, categoryId: true, price: true } } },
      take: 10,
    });

    // Get available products
    const availableProducts = await db.product.findMany({
      where: { isActive: true, id: { notIn: Array.from(purchasedProductIds) } },
      include: {
        category: { select: { id: true, name: true } },
        reviews: { select: { rating: true } },
      },
      take: 50,
    });

    if (availableProducts.length === 0) {
      return NextResponse.json({ success: true, data: [] });
    }

    const productList = availableProducts.map(p => ({
      id: p.id,
      name: p.name,
      price: p.price,
      category: p.category?.name || 'unknown',
      rating: p.reviews.length > 0 ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / p.reviews.length : 0,
      tags: p.tags,
      isFeatured: p.isFeatured,
      isBestSeller: p.isBestSeller,
    }));

    // Use LLM for personalized recommendations
    const prompt = `You are an e-commerce recommendation engine. Based on the user's purchase history and wishlist, recommend the most relevant products.

User's Purchase History:
${purchaseHistory.map(p => `- ${p.name} (category: ${p.category}, price: ${p.price})`).join('\n')}

User's Wishlist:
${wishlistItems.map(w => `- ${w.product.name} (category: ${w.product.categoryId || 'unknown'}, price: ${w.product.price})`).join('\n')}

Available Products:
${productList.map(p => `- ID: ${p.id}, Name: ${p.name}, Price: ${p.price}, Category: ${p.category}, Rating: ${p.rating.toFixed(1)}, Featured: ${p.isFeatured}, BestSeller: ${p.isBestSeller}`).join('\n')}

Recommend the top ${recommendationLimit} products for this user. Return ONLY a JSON array of objects with fields: productId, score (0-1), reason (brief explanation).
Example: [{"productId": "abc123", "score": 0.95, "reason": "Frequently bought with previous purchases"}]`;

    const zai = await ZAI.create();
    const response = await zai.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
    });

    let recommendations;
    try {
      const content = response.choices?.[0]?.message?.content || '[]';
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      recommendations = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
    } catch {
      recommendations = [];
    }

    // Validate recommendations and store in DB
    const validRecommendations: { product: { id: string; name: string; price: number; mainImage: string | null; category: string | undefined; slug: string }; score: number; reason: string }[] = [];
    for (const rec of recommendations.slice(0, recommendationLimit)) {
      const product = availableProducts.find(p => p.id === rec.productId);
      if (product) {
        await db.aiRecommendation.create({
          data: {
            userId,
            productId: product.id,
            type: recommendationType,
            score: rec.score || 0.5,
            source: 'hybrid',
          },
        });
        validRecommendations.push({
          product: {
            id: product.id,
            name: product.name,
            price: product.price,
            mainImage: product.mainImage,
            category: product.category?.name,
            slug: product.slug,
          },
          score: rec.score || 0.5,
          reason: rec.reason || 'Recommended based on your preferences',
        });
      }
    }

    return NextResponse.json({ success: true, data: validRecommendations });
  } catch (error) {
    console.error('Error generating recommendations:', error);
    return NextResponse.json({ success: false, error: 'Failed to generate recommendations' }, { status: 500 });
  }
}

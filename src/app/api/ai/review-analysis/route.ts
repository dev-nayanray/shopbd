import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, reviews, userId } = body;

    if (!productId && !reviews) {
      return NextResponse.json(
        { success: false, error: 'productId or reviews array is required' },
        { status: 400 }
      );
    }

    // If productId provided, fetch reviews from database
    let reviewsData = reviews;
    if (productId && !reviews) {
      const dbReviews = await db.review.findMany({
        where: { productId, isApproved: true },
        select: { id: true, rating: true, comment: true, title: true },
      });
      reviewsData = dbReviews;
    }

    if (!reviewsData || reviewsData.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No reviews to analyze' },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();

    const reviewsText = reviewsData
      .map((r: { rating: number; comment: string; title?: string }) =>
        `Rating: ${r.rating}/5${r.title ? ` | Title: ${r.title}` : ''} | Comment: ${r.comment}`
      )
      .join('\n');

    const prompt = `Analyze the following product reviews and provide sentiment analysis:

${reviewsText}

Analyze the reviews and provide:
1. Overall sentiment (positive, neutral, negative)
2. Sentiment breakdown (percentage)
3. Key positive themes
4. Key negative themes
5. Summary of common feedback
6. Suggestions for product improvement

Respond in JSON format:
{
  "overallSentiment": "positive/neutral/negative",
  "sentimentBreakdown": { "positive": 60, "neutral": 25, "negative": 15 },
  "positiveThemes": ["theme1", "theme2"],
  "negativeThemes": ["theme1", "theme2"],
  "summary": "Brief summary of overall feedback",
  "suggestions": ["suggestion1", "suggestion2"],
  "averageSentimentScore": 0.75
}`;

    const response = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are a product analytics expert. Analyze customer reviews to extract meaningful insights for e-commerce businesses.',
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
        // Fallback: calculate basic sentiment
        const totalReviews = reviewsData.length;
        const avgRating = reviewsData.reduce((sum: number, r: { rating: number }) => sum + r.rating, 0) / totalReviews;
        result = {
          overallSentiment: avgRating >= 3.5 ? 'positive' : avgRating >= 2.5 ? 'neutral' : 'negative',
          sentimentBreakdown: {
            positive: Math.round((reviewsData.filter((r: { rating: number }) => r.rating >= 4).length / totalReviews) * 100),
            neutral: Math.round((reviewsData.filter((r: { rating: number }) => r.rating === 3).length / totalReviews) * 100),
            negative: Math.round((reviewsData.filter((r: { rating: number }) => r.rating <= 2).length / totalReviews) * 100),
          },
          summary: content.substring(0, 300),
          averageSentimentScore: avgRating / 5,
        };
      }
    } catch {
      result = { overallSentiment: 'neutral', summary: 'Analysis failed' };
    }

    // Log the generation
    await db.aiGenerationLog.create({
      data: {
        userId: userId || null,
        type: 'review_analysis',
        input: JSON.stringify({ productId, reviewCount: reviewsData.length }),
        output: JSON.stringify(result),
        model: response.model || 'z-ai',
        tokensUsed: response.usage?.total_tokens || null,
      },
    });

    // Update reviews with AI sentiment if productId was provided
    if (productId) {
      const reviewsWithSentiment = reviewsData.map((r: { id: string; rating: number }) => ({
        id: r.id,
        sentiment: r.rating >= 4 ? 'positive' : r.rating === 3 ? 'neutral' : 'negative',
      }));

      for (const r of reviewsWithSentiment) {
        await db.review.update({
          where: { id: r.id },
          data: { aiSentiment: r.sentiment },
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: result,
      meta: {
        reviewsAnalyzed: reviewsData.length,
        model: response.model || 'z-ai',
        tokensUsed: response.usage?.total_tokens || 0,
      },
    });
  } catch (error) {
    console.error('Error analyzing reviews:', error);
    return NextResponse.json({ success: false, error: 'Failed to analyze reviews' }, { status: 500 });
  }
}

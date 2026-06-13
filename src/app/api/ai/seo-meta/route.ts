import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, productName, description, category, userId } = body;

    if (!productName) {
      return NextResponse.json(
        { success: false, error: 'productName is required' },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();

    const prompt = `Generate SEO meta tags for the following product:

Product Name: ${productName}
${category ? `Category: ${category}` : ''}
${description ? `Description: ${description.substring(0, 500)}` : ''}

Generate SEO-optimized meta tags suitable for a Bangladeshi e-commerce platform. Include relevant keywords that Bangladeshi shoppers would search for.

Respond in JSON format:
{
  "metaTitle": "SEO title (50-60 characters)",
  "metaDescription": "SEO description (150-160 characters)",
  "ogTitle": "Open Graph title",
  "ogDescription": "Open Graph description",
  "keywords": ["keyword1", "keyword2", "keyword3"],
  "canonicalUrl": "suggested canonical URL slug",
  "schemaMarkup": {
    "@type": "Product",
    "name": "product name",
    "description": "description",
    "offers": {
      "@type": "Offer",
      "priceCurrency": "BDT"
    }
  }
}`;

    const response = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are an SEO expert specializing in e-commerce optimization for the Bangladeshi market. Generate effective, keyword-rich meta tags.',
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
        result = {
          metaTitle: productName.substring(0, 60),
          metaDescription: (description || productName).substring(0, 160),
          keywords: [],
        };
      }
    } catch {
      result = {
        metaTitle: productName.substring(0, 60),
        metaDescription: (description || productName).substring(0, 160),
        keywords: [],
      };
    }

    // Log the generation
    await db.aiGenerationLog.create({
      data: {
        userId: userId || null,
        type: 'seo_meta',
        input: JSON.stringify({ productId, productName, category }),
        output: JSON.stringify(result),
        model: response.model || 'z-ai',
        tokensUsed: response.usage?.total_tokens || null,
      },
    });

    // Update product if productId is provided
    if (productId) {
      await db.product.update({
        where: { id: productId },
        data: {
          metaTitle: result.metaTitle || undefined,
          metaDescription: result.metaDescription || undefined,
          ogTitle: result.ogTitle || undefined,
          ogDescription: result.ogDescription || undefined,
          schemaMarkup: result.schemaMarkup ? JSON.stringify(result.schemaMarkup) : undefined,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: result,
      meta: {
        model: response.model || 'z-ai',
        tokensUsed: response.usage?.total_tokens || 0,
      },
    });
  } catch (error) {
    console.error('Error generating SEO meta:', error);
    return NextResponse.json({ success: false, error: 'Failed to generate SEO meta tags' }, { status: 500 });
  }
}

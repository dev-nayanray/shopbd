import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, productName, category, features, userId } = body;

    if (!productName) {
      return NextResponse.json(
        { success: false, error: 'productName is required' },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();

    const prompt = `Generate a compelling e-commerce product description for a product with the following details:

Product Name: ${productName}
${category ? `Category: ${category}` : ''}
${features ? `Key Features: ${Array.isArray(features) ? features.join(', ') : features}` : ''}

Requirements:
1. Write a detailed, engaging product description (150-300 words)
2. Include key selling points and benefits
3. Use persuasive language suitable for e-commerce
4. Include a short description (1-2 sentences) as a summary
5. Format with proper paragraphs

Respond in JSON format:
{
  "description": "full product description here",
  "shortDescription": "short summary here",
  "keyPoints": ["point 1", "point 2", "point 3"]
}`;

    const startTime = Date.now();
    const response = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are an expert e-commerce copywriter specializing in product descriptions for a Bangladeshi online marketplace called ShopBD. Write compelling, SEO-friendly descriptions that drive conversions.',
        },
        { role: 'user', content: prompt },
      ],
    });

    const generationTime = Date.now() - startTime;

    // Parse the AI response
    let result;
    try {
      const content = response.choices?.[0]?.message?.content || '';
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      } else {
        result = {
          description: content,
          shortDescription: content.substring(0, 150),
          keyPoints: [],
        };
      }
    } catch {
      result = {
        description: response.choices?.[0]?.message?.content || '',
        shortDescription: (response.choices?.[0]?.message?.content || '').substring(0, 150),
        keyPoints: [],
      };
    }

    // Log the generation
    await db.aiGenerationLog.create({
      data: {
        userId: userId || null,
        type: 'product_description',
        input: JSON.stringify({ productId, productName, category, features }),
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
          description: result.description || undefined,
          shortDesc: result.shortDescription || undefined,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: result,
      meta: {
        generationTime,
        model: response.model || 'z-ai',
        tokensUsed: response.usage?.total_tokens || 0,
      },
    });
  } catch (error) {
    console.error('Error generating product description:', error);
    return NextResponse.json({ success: false, error: 'Failed to generate product description' }, { status: 500 });
  }
}

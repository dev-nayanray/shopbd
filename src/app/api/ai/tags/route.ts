import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, productName, description, category, existingTags, userId } = body;

    if (!productName) {
      return NextResponse.json(
        { success: false, error: 'productName is required' },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();

    const prompt = `Generate relevant product tags for the following product:

Product Name: ${productName}
${category ? `Category: ${category}` : ''}
${description ? `Description: ${description.substring(0, 300)}` : ''}
${existingTags ? `Existing Tags: ${Array.isArray(existingTags) ? existingTags.join(', ') : existingTags}` : ''}

Generate 10-20 relevant tags that Bangladeshi shoppers would search for. Include:
- Product-specific tags
- Category-related tags
- Use-case tags
- Brand/style tags (if applicable)

Respond in JSON format:
{
  "tags": ["tag1", "tag2", "tag3", ...]
}`;

    const response = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are an e-commerce tag specialist. Generate relevant, searchable tags for products on a Bangladeshi marketplace. Include both English and commonly used Bengali transliterated terms.',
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
        result = { tags: [productName.toLowerCase(), category?.toLowerCase()].filter(Boolean) };
      }
    } catch {
      result = { tags: [productName.toLowerCase()] };
    }

    // Ensure tags is an array of strings
    if (!Array.isArray(result.tags)) {
      result.tags = [String(result.tags)];
    }

    // Log the generation
    await db.aiGenerationLog.create({
      data: {
        userId: userId || null,
        type: 'tags',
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
          tags: JSON.stringify(result.tags),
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
    console.error('Error generating tags:', error);
    return NextResponse.json({ success: false, error: 'Failed to generate tags' }, { status: 500 });
  }
}

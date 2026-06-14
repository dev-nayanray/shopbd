import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, tenantId, limit } = body;

    if (!query || query.trim().length === 0) {
      return NextResponse.json({ success: true, data: { suggestions: [], products: [] } });
    }

    const suggestionLimit = limit || 8;
    const tid = tenantId || request.headers.get('x-tenant-id');

    // Get search config for synonyms
    let synonyms: string[][] = [];
    let stopWords: string[] = [];
    if (tid) {
      const config = await db.searchConfig.findUnique({ where: { tenantId: tid } });
      if (config) {
        try { synonyms = JSON.parse(config.synonyms); } catch {}
        try { stopWords = JSON.parse(config.stopWords); } catch {}
      }
    }

    // Get recent popular search queries
    const recentSearches = await db.searchQuery.findMany({
      where: {
        query: { contains: query },
        results: { gt: 0 },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: { query: true, results: true },
    });

    // Search products in database
    const cleanQuery = query.replace(/[^\w\s]/g, '').trim();
    const products = await db.product.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: cleanQuery } },
          { description: { contains: cleanQuery } },
          { tags: { contains: cleanQuery } },
          { sku: { contains: cleanQuery } },
        ],
      },
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        mainImage: true,
        category: { select: { name: true } },
      },
      take: suggestionLimit,
    });

    // Get categories matching the query
    const categories = await db.category.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: cleanQuery } },
          { description: { contains: cleanQuery } },
        ],
      },
      select: { id: true, name: true, slug: true },
      take: 5,
    });

    // Use LLM for AI-powered suggestions
    const prompt = `You are a search suggestion engine for an e-commerce platform. Given the user's partial search query, suggest relevant search completions and related queries.

Search Query: "${query}"
${synonyms.length > 0 ? `Synonyms: ${JSON.stringify(synonyms)}` : ''}
Popular Recent Searches: ${recentSearches.map(s => s.query).join(', ')}

Matching Products Found: ${products.length}
${products.slice(0, 5).map(p => `- ${p.name} (${p.category?.name || 'Uncategorized'})`).join('\n')}

Matching Categories: ${categories.map(c => c.name).join(', ')}

Generate search suggestions. Return ONLY a JSON object:
{
  "completions": ["suggested completion 1", "suggested completion 2", ...],
  "relatedQueries": ["related query 1", "related query 2", ...],
  "didYouMean": "<alternative spelling if applicable or null>"
}

Provide up to 6 completions and 4 related queries.`;

    const zai = await ZAI.create();
    const response = await zai.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
    });

    let aiSuggestions;
    try {
      const content = response.choices?.[0]?.message?.content || '{}';
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      aiSuggestions = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    } catch {
      aiSuggestions = { completions: [], relatedQueries: [], didYouMean: null };
    }

    // Record the search query
    await db.searchQuery.create({
      data: {
        tenantId: tid || null,
        query,
        results: products.length,
        source: 'suggest',
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        query,
        suggestions: {
          completions: aiSuggestions.completions || [],
          relatedQueries: aiSuggestions.relatedQueries || [],
          didYouMean: aiSuggestions.didYouMean || null,
        },
        products,
        categories,
      },
    });
  } catch (error) {
    console.error('Error generating search suggestions:', error);
    return NextResponse.json({ success: false, error: 'Failed to generate search suggestions' }, { status: 500 });
  }
}

import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

function parseJsonField(value: string | null | undefined, fallback: unknown = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const isActive = searchParams.get('isActive');
    const sort = searchParams.get('sort') || 'createdAt';
    const order = searchParams.get('order') || 'desc';

    const where: Record<string, unknown> = {};
    if (category) where.category = category;
    if (isActive !== null && isActive !== undefined) where.isActive = isActive === 'true';
    else where.isActive = true;
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { content: { contains: search } },
      ];
    }

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = { [sort]: order };

    const [articles, total] = await Promise.all([
      db.knowledgeBaseArticle.findMany({
        where,
        select: {
          id: true,
          title: true,
          slug: true,
          category: true,
          tags: true,
          viewCount: true,
          helpfulCount: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy,
        skip,
        take: limit,
      }),
      db.knowledgeBaseArticle.count({ where }),
    ]);

    const enriched = articles.map((a) => ({
      ...a,
      tags: parseJsonField(a.tags, []),
    }));

    return NextResponse.json({
      success: true,
      data: enriched,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching knowledge base:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch knowledge base articles' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, slug, content, category, tags, isActive, authorId } = body;

    if (!title || !slug || !content) {
      return NextResponse.json(
        { success: false, error: 'title, slug, and content are required' },
        { status: 400 }
      );
    }

    const existing = await db.knowledgeBaseArticle.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Article slug already exists' },
        { status: 400 }
      );
    }

    const article = await db.knowledgeBaseArticle.create({
      data: {
        title,
        slug,
        content,
        category: category || null,
        tags: tags ? JSON.stringify(tags) : '[]',
        isActive: isActive !== undefined ? isActive : true,
        authorId: authorId || null,
      },
    });

    return NextResponse.json(
      { success: true, data: article, message: 'Article created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating knowledge base article:', error);
    return NextResponse.json({ success: false, error: 'Failed to create article' }, { status: 500 });
  }
}

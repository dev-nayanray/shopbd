import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

function parseJsonField(value: string | null | undefined, fallback: unknown = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const article = await db.knowledgeBaseArticle.findUnique({
      where: { slug },
    });

    if (!article) {
      return NextResponse.json({ success: false, error: 'Article not found' }, { status: 404 });
    }

    // Increment view count
    await db.knowledgeBaseArticle.update({
      where: { slug },
      data: { viewCount: { increment: 1 } },
    });

    return NextResponse.json({
      success: true,
      data: {
        ...article,
        tags: parseJsonField(article.tags, []),
      },
    });
  } catch (error) {
    console.error('Error fetching knowledge base article:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch article' }, { status: 500 });
  }
}

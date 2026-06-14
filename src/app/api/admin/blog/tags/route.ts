import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    // Get all unique tags from blog posts
    const posts = await db.blogPost.findMany({
      select: { tags: true },
    });

    const tagMap = new Map<string, number>();
    posts.forEach((post) => {
      let tags: string[] = [];
      try {
        tags = typeof post.tags === 'string' ? JSON.parse(post.tags) : (Array.isArray(post.tags) ? post.tags : []);
      } catch { tags = []; }
      tags.forEach((tag: string) => {
        tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
      });
    });

    const tags = Array.from(tagMap.entries()).map(([name, count], i) => ({
      id: `tag-${i}`,
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      postCount: count,
    }));

    return NextResponse.json({ tags });
  } catch (error) {
    console.error('Error fetching blog tags:', error);
    return NextResponse.json({ error: 'Failed to fetch tags' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    // Tags are managed as part of blog posts, not as a separate model
    // This endpoint is for reference/validation
    const body = await request.json();
    const { name } = body;

    if (!name) {
      return NextResponse.json({ error: 'Tag name is required' }, { status: 400 });
    }

    return NextResponse.json({ tag: { id: `tag-${Date.now()}`, name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), postCount: 0 } }, { status: 201 });
  } catch (error) {
    console.error('Error creating blog tag:', error);
    return NextResponse.json({ error: 'Failed to create tag' }, { status: 500 });
  }
}

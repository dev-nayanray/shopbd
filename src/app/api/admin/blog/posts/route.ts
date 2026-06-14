import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const search = searchParams.get('search');

    const where: Record<string, unknown> = {};
    if (status && status !== 'all') where.status = status;
    if (category) where.categoryId = category;
    if (search) where.title = { contains: search, mode: 'insensitive' };

    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      db.blogPost.findMany({
        where,
        include: {
          author: { select: { id: true, name: true, avatar: true, email: true } },
          category: { select: { id: true, name: true, slug: true } },
          _count: { select: { comments: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      db.blogPost.count({ where }),
    ]);

    const formattedPosts = posts.map(p => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      content: p.content,
      excerpt: p.excerpt,
      featuredImage: p.featuredImage,
      authorId: p.authorId,
      authorName: p.author?.name || 'Unknown',
      categoryId: p.categoryId,
      categoryName: p.category?.name || null,
      tags: typeof p.tags === 'string' ? JSON.parse(p.tags) : (p.tags || []),
      status: p.status,
      metaTitle: p.metaTitle,
      metaDescription: p.metaDescription,
      viewCount: p.viewCount,
      commentCount: p._count?.comments || 0,
      publishedAt: p.publishedAt?.toISOString() || null,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    }));

    return NextResponse.json({
      posts: formattedPosts,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching admin blog posts:', error);
    return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, slug, content, excerpt, categoryId, tags, featuredImage, metaTitle, metaDescription, status } = body;

    if (!title || !content) {
      return NextResponse.json({ error: 'Title and content are required' }, { status: 400 });
    }

    // Find or create a default author
    const adminUser = await db.user.findFirst({ where: { role: 'super_admin' } });
    if (!adminUser) {
      return NextResponse.json({ error: 'No admin user found' }, { status: 400 });
    }

    const post = await db.blogPost.create({
      data: {
        title,
        slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        content,
        excerpt: excerpt || null,
        featuredImage: featuredImage || null,
        authorId: adminUser.id,
        categoryId: categoryId || null,
        tags: tags ? JSON.stringify(tags) : '[]',
        metaTitle: metaTitle || null,
        metaDescription: metaDescription || null,
        status: status || 'draft',
        publishedAt: status === 'published' ? new Date() : null,
      },
    });

    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    console.error('Error creating blog post:', error);
    return NextResponse.json({ error: 'Failed to create post' }, { status: 500 });
  }
}

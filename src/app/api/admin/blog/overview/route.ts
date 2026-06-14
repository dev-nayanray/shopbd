import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const [posts, categories, comments] = await Promise.all([
      db.blogPost.findMany({
        include: {
          author: { select: { id: true, name: true, avatar: true } },
          category: { select: { id: true, name: true, slug: true } },
          _count: { select: { comments: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      db.blogCategory.findMany({
        include: { _count: { select: { posts: true } } },
      }),
      db.blogComment.findMany({
        include: { post: { select: { id: true, title: true } } },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
    ]);

    const tagMap = new Map<string, number>();
    posts.forEach((post) => {
      let tags: string[] = [];
      try { tags = typeof post.tags === 'string' ? JSON.parse(post.tags) : (Array.isArray(post.tags) ? post.tags : []); } catch { tags = []; }
      tags.forEach((tag: string) => {
        tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
      });
    });
    const tags = Array.from(tagMap.entries()).map(([name, count], i) => ({
      id: `tag-${i}`, name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), postCount: count,
    }));

    const authorIds = [...new Set(posts.map(p => p.authorId))];
    const authorUsers = authorIds.length > 0 ? await db.user.findMany({
      where: { id: { in: authorIds } },
      select: { id: true, name: true, email: true, avatar: true, _count: { select: { blogPosts: true } } },
    }) : [];
    const authors = authorUsers.map(a => ({
      id: a.id, name: a.name || 'Unknown', email: a.email, avatar: a.avatar, bio: null, postCount: a._count.blogPosts,
    }));

    const formattedPosts = posts.map(p => ({
      id: p.id, title: p.title, slug: p.slug, content: p.content, excerpt: p.excerpt,
      featuredImage: p.featuredImage, authorId: p.authorId, authorName: p.author?.name || 'Unknown',
      categoryId: p.categoryId, categoryName: p.category?.name || null,
      tags: typeof p.tags === 'string' ? JSON.parse(p.tags) : (p.tags || []),
      status: p.status, metaTitle: p.metaTitle, metaDescription: p.metaDescription,
      viewCount: p.viewCount, commentCount: p._count?.comments || 0,
      publishedAt: p.publishedAt?.toISOString() || null,
      createdAt: p.createdAt.toISOString(), updatedAt: p.updatedAt.toISOString(),
    }));

    const formattedCategories = categories.map(c => ({
      id: c.id, name: c.name, slug: c.slug, description: c.description,
      postCount: c._count.posts, parentId: null,
    }));

    const formattedComments = comments.map(c => ({
      id: c.id, postId: c.postId, postTitle: c.post?.title || '',
      name: c.name, email: c.email, content: c.content,
      isApproved: c.isApproved, createdAt: c.createdAt.toISOString(),
    }));

    return NextResponse.json({
      posts: formattedPosts,
      categories: formattedCategories,
      tags,
      authors,
      comments: formattedComments,
    });
  } catch (error) {
    console.error('Error fetching blog overview:', error);
    return NextResponse.json({ error: 'Failed to fetch blog data' }, { status: 500 });
  }
}

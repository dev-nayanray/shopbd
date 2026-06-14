import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const authors = await db.user.findMany({
      where: { blogPosts: { some: {} } },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        _count: { select: { blogPosts: true } },
      },
    });

    const formatted = authors.map(a => ({
      id: a.id,
      name: a.name || 'Unknown',
      email: a.email,
      avatar: a.avatar,
      bio: null,
      postCount: a._count.blogPosts,
    }));

    return NextResponse.json({ authors: formatted });
  } catch (error) {
    console.error('Error fetching blog authors:', error);
    return NextResponse.json({ error: 'Failed to fetch authors' }, { status: 500 });
  }
}

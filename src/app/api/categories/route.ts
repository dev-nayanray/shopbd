import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const categories = await db.category.findMany({
      where: { isActive: true },
      include: {
        _count: {
          select: { products: { where: { isActive: true } } },
        },
        children: {
          where: { isActive: true },
          include: {
            _count: {
              select: { products: { where: { isActive: true } } },
            },
          },
        },
      },
      orderBy: { sortOrder: 'asc' },
    });

    const enrichedCategories = categories.map(({ _count, ...cat }) => ({
      ...cat,
      productCount: _count.products,
    }));

    return NextResponse.json({ categories: enrichedCategories });
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}

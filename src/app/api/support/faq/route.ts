import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const category = searchParams.get('category') || '';
    const isActive = searchParams.get('isActive');
    const sort = searchParams.get('sort') || 'sortOrder';
    const order = searchParams.get('order') || 'asc';

    const where: Record<string, unknown> = {};
    if (category) where.category = category;
    if (isActive !== null && isActive !== undefined) where.isActive = isActive === 'true';
    else where.isActive = true;

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = { [sort]: order };

    const [faqs, total] = await Promise.all([
      db.faq.findMany({ where, orderBy, skip, take: limit }),
      db.faq.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: faqs,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching FAQs:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch FAQs' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { question, answer, category, sortOrder, isActive } = body;

    if (!question || !answer) {
      return NextResponse.json(
        { success: false, error: 'question and answer are required' },
        { status: 400 }
      );
    }

    const faq = await db.faq.create({
      data: {
        question,
        answer,
        category: category || null,
        sortOrder: sortOrder || 0,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json(
      { success: true, data: faq, message: 'FAQ created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating FAQ:', error);
    return NextResponse.json({ success: false, error: 'Failed to create FAQ' }, { status: 500 });
  }
}

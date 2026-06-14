import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const languageCode = searchParams.get('languageCode');
    const group = searchParams.get('group');
    const key = searchParams.get('key');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '100');

    const where: Record<string, unknown> = {};
    if (languageCode) where.languageCode = languageCode;
    if (group) where.group = group;
    if (key) where.key = { contains: key };

    const skip = (page - 1) * limit;
    const [translations, total] = await Promise.all([
      db.translation.findMany({
        where,
        orderBy: [{ group: 'asc' }, { key: 'asc' }],
        skip,
        take: limit,
      }),
      db.translation.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: translations,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error listing translations:', error);
    return NextResponse.json({ success: false, error: 'Failed to list translations' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { languageCode, group, key, value } = body;

    if (!languageCode || !group || !key || value === undefined) {
      return NextResponse.json({ success: false, error: 'languageCode, group, key, and value are required' }, { status: 400 });
    }

    const language = await db.language.findUnique({ where: { code: languageCode } });
    if (!language) {
      return NextResponse.json({ success: false, error: 'Language not found' }, { status: 404 });
    }

    const translation = await db.translation.upsert({
      where: { languageCode_group_key: { languageCode, group, key } },
      update: { value },
      create: { languageCode, group, key, value },
    });

    return NextResponse.json({ success: true, data: translation }, { status: 201 });
  } catch (error) {
    console.error('Error creating/updating translation:', error);
    return NextResponse.json({ success: false, error: 'Failed to create/update translation' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const active = searchParams.get('active');

    const where: Record<string, unknown> = {};
    if (active === 'true') where.isActive = true;

    const languages = await db.language.findMany({
      where,
      orderBy: { sortOrder: 'asc' },
    });

    return NextResponse.json({ success: true, data: languages });
  } catch (error) {
    console.error('Error listing languages:', error);
    return NextResponse.json({ success: false, error: 'Failed to list languages' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code, name, nativeName, isRtl, isActive, sortOrder } = body;

    if (!code || !name || !nativeName) {
      return NextResponse.json({ success: false, error: 'code, name, and nativeName are required' }, { status: 400 });
    }

    const existing = await db.language.findUnique({ where: { code } });
    if (existing) {
      return NextResponse.json({ success: false, error: 'Language with this code already exists' }, { status: 409 });
    }

    const language = await db.language.create({
      data: {
        code: code.toLowerCase(),
        name,
        nativeName,
        isRtl: isRtl ?? false,
        isActive: isActive !== undefined ? isActive : true,
        sortOrder: sortOrder ?? 0,
      },
    });

    return NextResponse.json({ success: true, data: language }, { status: 201 });
  } catch (error) {
    console.error('Error adding language:', error);
    return NextResponse.json({ success: false, error: 'Failed to add language' }, { status: 500 });
  }
}

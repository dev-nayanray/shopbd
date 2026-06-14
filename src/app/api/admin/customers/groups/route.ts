import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const groups = await db.customerGroup.findMany({
      include: {
        _count: { select: { members: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ groups });
  } catch (error) {
    console.error('Error fetching customer groups:', error);
    return NextResponse.json({ error: 'Failed to fetch groups' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, discount, color, autoRule } = body;

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const group = await db.customerGroup.create({
      data: {
        name,
        description: description || null,
        discount: discount || 0,
        color: color || '#10b981',
        autoRule: autoRule ? JSON.stringify(autoRule) : null,
      },
    });

    return NextResponse.json({ group }, { status: 201 });
  } catch (error) {
    console.error('Error creating customer group:', error);
    return NextResponse.json({ error: 'Failed to create group' }, { status: 500 });
  }
}

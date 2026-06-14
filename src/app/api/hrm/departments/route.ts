import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const departments = await db.department.findMany({
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(departments);
  } catch (error) {
    console.error('[HRM_DEPARTMENTS_GET]', error);
    return NextResponse.json({ error: 'Failed to fetch departments' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, code, headId, parentId, budget } = body;

    if (!name) {
      return NextResponse.json({ error: 'Department name is required' }, { status: 400 });
    }

    const department = await db.department.create({
      data: {
        name,
        code,
        headId,
        parentId,
        budget: budget || 0,
      },
    });

    return NextResponse.json(department, { status: 201 });
  } catch (error) {
    console.error('[HRM_DEPARTMENTS_POST]', error);
    return NextResponse.json({ error: 'Failed to create department' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const checklist = await db.goLiveChecklist.findMany({ orderBy: [{ category: 'asc' }, { item: 'asc' }] });

    const total = checklist.length;
    const passed = checklist.filter((c: any) => c.status === 'passed').length;
    const failed = checklist.filter((c: any) => c.status === 'failed').length;
    const pending = checklist.filter((c: any) => c.status === 'pending').length;
    const progress = total > 0 ? Math.round((passed / total) * 100) : 0;

    // Group by category
    const grouped: Record<string, any[]> = {};
    for (const item of checklist) {
      if (!grouped[item.category]) grouped[item.category] = [];
      grouped[item.category].push(item);
    }

    return NextResponse.json({
      checklist,
      grouped,
      stats: { total, passed, failed, pending, progress },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch go-live checklist' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const item = await db.goLiveChecklist.create({ data: body });
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create checklist item' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, ...data } = body;
    const item = await db.goLiveChecklist.update({ where: { id }, data });
    return NextResponse.json(item);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update checklist item' }, { status: 500 });
  }
}

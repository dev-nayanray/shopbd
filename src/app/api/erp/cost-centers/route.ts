import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') || '';
    const isActive = searchParams.get('isActive');

    const where: Record<string, unknown> = {};
    if (type) where.type = type;
    if (isActive !== null && isActive !== undefined && isActive !== '') where.isActive = isActive === 'true';

    const costCenters = await db.costCenter.findMany({
      where,
      orderBy: { code: 'asc' },
    });

    return NextResponse.json({ costCenters, total: costCenters.length });
  } catch (error) {
    console.error('ERP cost centers GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch cost centers' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const costCenter = await db.costCenter.create({
      data: {
        tenantId: body.tenantId || null,
        code: body.code,
        name: body.name,
        type: body.type,
        parentId: body.parentId || null,
        budget: body.budget || 0,
        isActive: body.isActive !== undefined ? body.isActive : true,
      },
    });
    return NextResponse.json(costCenter, { status: 201 });
  } catch (error) {
    console.error('ERP cost center POST error:', error);
    return NextResponse.json({ error: 'Failed to create cost center' }, { status: 500 });
  }
}

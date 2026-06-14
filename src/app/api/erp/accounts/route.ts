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

    const accounts = await db.chartOfAccount.findMany({
      where,
      orderBy: [{ type: 'asc' }, { code: 'asc' }],
    });

    // Group by type for chart of accounts tree
    const grouped = accounts.reduce((acc, account) => {
      if (!acc[account.type]) acc[account.type] = [];
      acc[account.type].push(account);
      return acc;
    }, {} as Record<string, typeof accounts>);

    return NextResponse.json({ accounts, grouped, total: accounts.length });
  } catch (error) {
    console.error('ERP accounts GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch accounts' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const account = await db.chartOfAccount.create({
      data: {
        tenantId: body.tenantId || null,
        code: body.code,
        name: body.name,
        type: body.type,
        subType: body.subType || null,
        parentId: body.parentId || null,
        isSystem: body.isSystem || false,
        isActive: body.isActive !== undefined ? body.isActive : true,
        balance: body.balance || 0,
      },
    });
    return NextResponse.json(account, { status: 201 });
  } catch (error) {
    console.error('ERP account POST error:', error);
    return NextResponse.json({ error: 'Failed to create account' }, { status: 500 });
  }
}

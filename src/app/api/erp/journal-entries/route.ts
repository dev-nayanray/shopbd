import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (status) where.status = status;

    const [entries, total] = await Promise.all([
      db.journalEntry.findMany({
        where,
        skip,
        take: limit,
        orderBy: { date: 'desc' },
        include: {
          lines: {
            include: {
              account: { select: { id: true, code: true, name: true, type: true } },
            },
          },
        },
      }),
      db.journalEntry.count({ where }),
    ]);

    return NextResponse.json({ entries, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    console.error('ERP journal entries GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch journal entries' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Validate balanced entry
    const totalDebit = (body.lines || []).reduce((sum: number, l: { debit?: number }) => sum + (l.debit || 0), 0);
    const totalCredit = (body.lines || []).reduce((sum: number, l: { credit?: number }) => sum + (l.credit || 0), 0);

    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      return NextResponse.json(
        { error: `Entry is not balanced. Debits: ${totalDebit}, Credits: ${totalCredit}` },
        { status: 400 }
      );
    }

    // Generate entry number
    const lastEntry = await db.journalEntry.findFirst({
      orderBy: { createdAt: 'desc' },
      select: { entryNumber: true },
    });
    const entryNumber = lastEntry
      ? `JE-${String(parseInt(lastEntry.entryNumber.replace('JE-', '')) + 1).padStart(6, '0')}`
      : 'JE-000001';

    const entry = await db.journalEntry.create({
      data: {
        tenantId: body.tenantId || null,
        entryNumber,
        date: new Date(body.date),
        description: body.description,
        reference: body.reference || null,
        status: 'draft',
        totalDebit,
        totalCredit,
        createdBy: body.createdBy || null,
        lines: {
          create: (body.lines || []).map((line: { accountId: string; debit?: number; credit?: number; description?: string; costCenter?: string }) => ({
            accountId: line.accountId,
            debit: line.debit || 0,
            credit: line.credit || 0,
            description: line.description || null,
            costCenter: line.costCenter || null,
          })),
        },
      },
      include: {
        lines: { include: { account: true } },
      },
    });

    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    console.error('ERP journal entry POST error:', error);
    return NextResponse.json({ error: 'Failed to create journal entry' }, { status: 500 });
  }
}

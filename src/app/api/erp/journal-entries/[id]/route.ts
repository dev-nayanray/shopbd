import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const action = body.action; // 'post' or 'reverse'

    const existing = await db.journalEntry.findUnique({
      where: { id },
      include: { lines: true },
    });

    if (!existing) return NextResponse.json({ error: 'Entry not found' }, { status: 404 });

    if (action === 'post') {
      if (existing.status !== 'draft') {
        return NextResponse.json({ error: 'Only draft entries can be posted' }, { status: 400 });
      }

      // Update account balances
      for (const line of existing.lines) {
        const account = await db.chartOfAccount.findUnique({ where: { id: line.accountId } });
        if (account) {
          let balanceChange = 0;
          if (['asset', 'expense'].includes(account.type)) {
            balanceChange = line.debit - line.credit;
          } else {
            balanceChange = line.credit - line.debit;
          }
          await db.chartOfAccount.update({
            where: { id: line.accountId },
            data: { balance: account.balance + balanceChange },
          });
        }
      }

      const entry = await db.journalEntry.update({
        where: { id },
        data: { status: 'posted', postedAt: new Date() },
        include: { lines: { include: { account: true } } },
      });

      return NextResponse.json(entry);
    } else if (action === 'reverse') {
      if (existing.status !== 'posted') {
        return NextResponse.json({ error: 'Only posted entries can be reversed' }, { status: 400 });
      }

      // Reverse account balances
      for (const line of existing.lines) {
        const account = await db.chartOfAccount.findUnique({ where: { id: line.accountId } });
        if (account) {
          let balanceChange = 0;
          if (['asset', 'expense'].includes(account.type)) {
            balanceChange = line.credit - line.debit;
          } else {
            balanceChange = line.debit - line.credit;
          }
          await db.chartOfAccount.update({
            where: { id: line.accountId },
            data: { balance: account.balance + balanceChange },
          });
        }
      }

      const entry = await db.journalEntry.update({
        where: { id },
        data: { status: 'reversed', reversedAt: new Date() },
        include: { lines: { include: { account: true } } },
      });

      return NextResponse.json(entry);
    }

    return NextResponse.json({ error: 'Invalid action. Use "post" or "reverse"' }, { status: 400 });
  } catch (error) {
    console.error('ERP journal entry PUT error:', error);
    return NextResponse.json({ error: 'Failed to update journal entry' }, { status: 500 });
  }
}

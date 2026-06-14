import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const stage = searchParams.get('stage') || '';
    const contactId = searchParams.get('contactId') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (stage) where.stage = stage;
    if (contactId) where.contactId = contactId;

    const [deals, total] = await Promise.all([
      db.crmDeal.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          contact: { select: { id: true, firstName: true, lastName: true, email: true, company: true } },
        },
      }),
      db.crmDeal.count({ where }),
    ]);

    // Pipeline summary
    const pipelineSummary = await db.crmDeal.groupBy({
      by: ['stage'],
      _sum: { value: true },
      _count: true,
    });

    return NextResponse.json({ deals, total, pipelineSummary, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    console.error('CRM deals GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch deals' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const deal = await db.crmDeal.create({
      data: {
        contactId: body.contactId,
        tenantId: body.tenantId || null,
        title: body.title,
        value: body.value || 0,
        stage: body.stage || 'qualification',
        probability: body.probability || 20,
        expectedCloseDate: body.expectedCloseDate ? new Date(body.expectedCloseDate) : null,
        ownerId: body.ownerId || null,
        products: body.products ? JSON.stringify(body.products) : null,
      },
    });
    return NextResponse.json(deal, { status: 201 });
  } catch (error) {
    console.error('CRM deal POST error:', error);
    return NextResponse.json({ error: 'Failed to create deal' }, { status: 500 });
  }
}

import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const type = searchParams.get('type') || '';
    const sort = searchParams.get('sort') || 'createdAt';
    const order = searchParams.get('order') || 'desc';

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (type) where.type = type;
    if (search) where.name = { contains: search };

    const skip = (page - 1) * limit;
    const orderBy: Record<string, string> = { [sort]: order };

    const [campaigns, total] = await Promise.all([
      db.emailCampaign.findMany({
        where,
        include: { _count: { select: { logs: true } } },
        orderBy,
        skip,
        take: limit,
      }),
      db.emailCampaign.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: campaigns,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Error fetching email campaigns:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch email campaigns' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, subject, body: emailBody, type, targetGroup, scheduledAt } = body;

    if (!name || !subject || !emailBody) {
      return NextResponse.json(
        { success: false, error: 'name, subject, and body are required' },
        { status: 400 }
      );
    }

    const campaign = await db.emailCampaign.create({
      data: {
        name,
        subject,
        body: emailBody,
        type: type || 'promotional',
        status: 'draft',
        targetGroup: targetGroup || 'all',
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      },
    });

    return NextResponse.json(
      { success: true, data: campaign, message: 'Email campaign created' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating email campaign:', error);
    return NextResponse.json({ success: false, error: 'Failed to create email campaign' }, { status: 500 });
  }
}

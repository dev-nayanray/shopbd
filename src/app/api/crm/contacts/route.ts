import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const type = searchParams.get('type') || '';
    const status = searchParams.get('status') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { firstName: { contains: search } },
        { lastName: { contains: search } },
        { email: { contains: search } },
        { company: { contains: search } },
      ];
    }
    if (type) where.type = type;
    if (status) where.status = status;

    const [contacts, total] = await Promise.all([
      db.crmContact.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: { select: { deals: true, activities: true, tasks: true } },
        },
      }),
      db.crmContact.count({ where }),
    ]);

    return NextResponse.json({ contacts, total, page, limit, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    console.error('CRM contacts GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch contacts' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const contact = await db.crmContact.create({
      data: {
        type: body.type || 'lead',
        firstName: body.firstName,
        lastName: body.lastName,
        email: body.email,
        phone: body.phone || null,
        company: body.company || null,
        jobTitle: body.jobTitle || null,
        website: body.website || null,
        linkedin: body.linkedin || null,
        source: body.source || null,
        industry: body.industry || null,
        leadScore: body.leadScore || 0,
        lifecycleStage: body.lifecycleStage || 'subscriber',
        status: body.status || 'active',
        ownerId: body.ownerId || null,
        value: body.value || 0,
        tags: body.tags ? JSON.stringify(body.tags) : null,
        customFields: body.customFields ? JSON.stringify(body.customFields) : null,
        address: body.address ? JSON.stringify(body.address) : null,
      },
    });
    return NextResponse.json(contact, { status: 201 });
  } catch (error) {
    console.error('CRM contact POST error:', error);
    return NextResponse.json({ error: 'Failed to create contact' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const isPublic = searchParams.get('isPublic');
    const limit = parseInt(searchParams.get('limit') || '50');

    const where: Record<string, unknown> = { status: 'active' };
    if (category) where.category = category;
    if (isPublic !== null) where.isPublic = isPublic === 'true';

    const agents = await db.aiAgent.findMany({
      where,
      orderBy: { installCount: 'desc' },
      take: limit,
    });

    return NextResponse.json({ agents });
  } catch (error) {
    console.error('AI Marketplace Agents GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch agents' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, name, description, category, version, config, skills, isPublic, publisherId, price } = body;

    if (!name || !description || !category) {
      return NextResponse.json({ error: 'name, description, and category are required' }, { status: 400 });
    }

    const agent = await db.aiAgent.create({
      data: {
        tenantId,
        name,
        description,
        category,
        version: version || '1.0.0',
        config: typeof config === 'string' ? config : JSON.stringify(config || {}),
        skills: skills ? (typeof skills === 'string' ? skills : JSON.stringify(skills)) : null,
        isPublic: isPublic ?? false,
        publisherId,
        price: price || 0,
        status: 'active',
      },
    });

    return NextResponse.json({ agent }, { status: 201 });
  } catch (error) {
    console.error('AI Marketplace Agents POST error:', error);
    return NextResponse.json({ error: 'Failed to publish agent' }, { status: 500 });
  }
}

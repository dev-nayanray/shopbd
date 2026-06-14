import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const agent = await db.aiAgent.findUnique({ where: { id } });

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }

    return NextResponse.json({ agent });
  } catch (error) {
    console.error('AI Agent GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch agent' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { name, description, category, version, config, skills, isPublic, price, status } = body;

    const existing = await db.aiAgent.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }

    const agent = await db.aiAgent.update({
      where: { id },
      data: {
        name,
        description,
        category,
        version,
        config: config ? (typeof config === 'string' ? config : JSON.stringify(config)) : undefined,
        skills: skills ? (typeof skills === 'string' ? skills : JSON.stringify(skills)) : undefined,
        isPublic,
        price,
        status,
      },
    });

    return NextResponse.json({ agent });
  } catch (error) {
    console.error('AI Agent PUT error:', error);
    return NextResponse.json({ error: 'Failed to update agent' }, { status: 500 });
  }
}

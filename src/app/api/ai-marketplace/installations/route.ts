import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const tenantId = searchParams.get('tenantId');
    const isActive = searchParams.get('isActive');

    const where: Record<string, unknown> = {};
    if (tenantId) where.tenantId = tenantId;
    if (isActive !== null) where.isActive = isActive === 'true';

    const installations = await db.aiAgentInstallation.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    // Enrich with agent data
    const enriched = await Promise.all(installations.map(async (inst) => {
      const agent = await db.aiAgent.findUnique({ where: { id: inst.agentId } });
      return { ...inst, agent };
    }));

    return NextResponse.json({ installations: enriched });
  } catch (error) {
    console.error('AI Marketplace Installations GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch installations' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { agentId, tenantId, config } = body;

    if (!agentId) {
      return NextResponse.json({ error: 'agentId is required' }, { status: 400 });
    }

    const agent = await db.aiAgent.findUnique({ where: { id: agentId } });
    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }

    const installation = await db.aiAgentInstallation.create({
      data: {
        agentId,
        tenantId,
        config: config ? (typeof config === 'string' ? config : JSON.stringify(config)) : null,
        isActive: true,
      },
    });

    // Increment install count
    await db.aiAgent.update({
      where: { id: agentId },
      data: { installCount: { increment: 1 } },
    });

    return NextResponse.json({ installation }, { status: 201 });
  } catch (error) {
    console.error('AI Marketplace Install POST error:', error);
    return NextResponse.json({ error: 'Failed to install agent' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Installation id is required' }, { status: 400 });
    }

    const installation = await db.aiAgentInstallation.findUnique({ where: { id } });
    if (!installation) {
      return NextResponse.json({ error: 'Installation not found' }, { status: 404 });
    }

    await db.aiAgentInstallation.delete({ where: { id } });

    // Decrement install count
    await db.aiAgent.update({
      where: { id: installation.agentId },
      data: { installCount: { decrement: 1 } },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('AI Marketplace Uninstall error:', error);
    return NextResponse.json({ error: 'Failed to uninstall agent' }, { status: 500 });
  }
}

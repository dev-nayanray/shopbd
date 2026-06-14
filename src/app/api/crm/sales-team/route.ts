import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const team = searchParams.get('team') || '';
    const role = searchParams.get('role') || '';

    const where: Record<string, unknown> = {};
    if (team) where.team = team;
    if (role) where.role = role;

    const salesTeam = await db.salesTeam.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    // Enrich with user data
    const enriched = await Promise.all(salesTeam.map(async (member) => {
      const user = await db.user.findUnique({
        where: { id: member.userId },
        select: { id: true, name: true, email: true, avatar: true },
      });
      return { ...member, user };
    }));

    return NextResponse.json({ salesTeam: enriched });
  } catch (error) {
    console.error('Sales team GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch sales team' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const member = await db.salesTeam.create({
      data: {
        userId: body.userId,
        tenantId: body.tenantId || null,
        role: body.role || 'rep',
        team: body.team || null,
        quota: body.quota || 0,
        commissionRate: body.commissionRate || 0,
        region: body.region || null,
      },
    });

    const user = await db.user.findUnique({
      where: { id: member.userId },
      select: { id: true, name: true, email: true, avatar: true },
    });

    return NextResponse.json({ ...member, user }, { status: 201 });
  } catch (error) {
    console.error('Sales team POST error:', error);
    return NextResponse.json({ error: 'Failed to add sales team member' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const severity = searchParams.get('severity');
    const active = searchParams.get('active');

    const where: Record<string, unknown> = {};
    if (type) where.type = type;
    if (severity) where.severity = severity;
    if (active === 'true') where.isActive = true;

    const rules = await db.fraudRule.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    const enriched = rules.map(r => ({
      ...r,
      condition: parseJsonField(r.condition, {}),
    }));

    return NextResponse.json({ success: true, data: enriched });
  } catch (error) {
    console.error('Error listing fraud rules:', error);
    return NextResponse.json({ success: false, error: 'Failed to list fraud rules' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, type, condition, action, severity, isActive } = body;

    if (!name || !type || !condition || !action) {
      return NextResponse.json({ success: false, error: 'name, type, condition, and action are required' }, { status: 400 });
    }

    const validTypes = ['velocity', 'amount', 'location', 'pattern'];
    if (!validTypes.includes(type)) {
      return NextResponse.json({ success: false, error: `type must be one of: ${validTypes.join(', ')}` }, { status: 400 });
    }

    const validActions = ['block', 'flag', 'review'];
    if (!validActions.includes(action)) {
      return NextResponse.json({ success: false, error: `action must be one of: ${validActions.join(', ')}` }, { status: 400 });
    }

    const rule = await db.fraudRule.create({
      data: {
        name,
        type,
        condition: JSON.stringify(condition),
        action,
        severity: severity || 'medium',
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json({ success: true, data: { ...rule, condition: parseJsonField(rule.condition, {}) } }, { status: 201 });
  } catch (error) {
    console.error('Error creating fraud rule:', error);
    return NextResponse.json({ success: false, error: 'Failed to create fraud rule' }, { status: 500 });
  }
}

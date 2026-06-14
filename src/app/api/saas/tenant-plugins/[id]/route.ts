import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { config, status, isEnabled } = body;

    const existing = await db.tenantPlugin.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Tenant plugin not found' }, { status: 404 });
    }

    const data: Record<string, unknown> = {};
    if (config) data.config = JSON.stringify(config);
    if (status) data.status = status;
    if (isEnabled !== undefined) data.status = isEnabled ? 'active' : 'disabled';

    const tenantPlugin = await db.tenantPlugin.update({ where: { id }, data });

    return NextResponse.json({
      success: true,
      data: { ...tenantPlugin, config: parseJsonField(tenantPlugin.config, {}) },
    });
  } catch (error) {
    console.error('Error updating tenant plugin:', error);
    return NextResponse.json({ success: false, error: 'Failed to update tenant plugin' }, { status: 500 });
  }
}

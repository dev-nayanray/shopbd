import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const plugin = await db.plugin.findUnique({
      where: { id },
      include: {
        installations: {
          select: { id: true, tenantId: true, status: true, installedAt: true },
        },
        _count: { select: { installations: true } },
      },
    });

    if (!plugin) {
      return NextResponse.json({ success: false, error: 'Plugin not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: {
        ...plugin,
        config: parseJsonField(plugin.config, {}),
        permissions: parseJsonField(plugin.permissions, []),
        installationCount: plugin._count.installations,
      },
    });
  } catch (error) {
    console.error('Error fetching plugin:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch plugin' }, { status: 500 });
  }
}

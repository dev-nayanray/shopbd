import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function PATCH(request: NextRequest) {
  try {
    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');
    if (!tenantId) {
      return NextResponse.json({ success: false, error: 'Tenant ID is required' }, { status: 400 });
    }

    const body = await request.json();
    const { style, columns, socialLinks, paymentIcons, newsletter, copyright, links } = body;

    const existing = await db.tenantThemeConfig.findUnique({ where: { tenantId } });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Theme config not found' }, { status: 404 });
    }

    const currentFooter = parseJsonField(existing.footerConfig, {});
    const updatedFooter = {
      ...currentFooter,
      ...(style !== undefined && { style }),
      ...(columns !== undefined && { columns }),
      ...(socialLinks !== undefined && { socialLinks }),
      ...(paymentIcons !== undefined && { paymentIcons }),
      ...(newsletter !== undefined && { newsletter }),
      ...(copyright !== undefined && { copyright }),
      ...(links !== undefined && { links }),
    };

    const updateData: Record<string, unknown> = { footerConfig: JSON.stringify(updatedFooter) };
    if (style) updateData.footerStyle = style;

    const config = await db.tenantThemeConfig.update({
      where: { tenantId },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      data: { ...config, footerConfig: parseJsonField(config.footerConfig, {}) },
    });
  } catch (error) {
    console.error('Error updating footer config:', error);
    return NextResponse.json({ success: false, error: 'Failed to update footer config' }, { status: 500 });
  }
}

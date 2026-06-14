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
    const { style, logo, navigation, topBar, searchBar, cart, menu, announcements } = body;

    const existing = await db.tenantThemeConfig.findUnique({ where: { tenantId } });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Theme config not found' }, { status: 404 });
    }

    const currentHeader = parseJsonField(existing.headerConfig, {});
    const updatedHeader = {
      ...currentHeader,
      ...(style !== undefined && { style }),
      ...(logo !== undefined && { logo }),
      ...(navigation !== undefined && { navigation }),
      ...(topBar !== undefined && { topBar }),
      ...(searchBar !== undefined && { searchBar }),
      ...(cart !== undefined && { cart }),
      ...(menu !== undefined && { menu }),
      ...(announcements !== undefined && { announcements }),
    };

    const updateData: Record<string, unknown> = { headerConfig: JSON.stringify(updatedHeader) };
    if (style) updateData.headerStyle = style;

    const config = await db.tenantThemeConfig.update({
      where: { tenantId },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      data: { ...config, headerConfig: parseJsonField(config.headerConfig, {}) },
    });
  } catch (error) {
    console.error('Error updating header config:', error);
    return NextResponse.json({ success: false, error: 'Failed to update header config' }, { status: 500 });
  }
}

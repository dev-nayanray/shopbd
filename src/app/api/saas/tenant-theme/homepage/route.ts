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
    const { sections, layout } = body;

    if (!sections && !layout) {
      return NextResponse.json({ success: false, error: 'sections or layout is required' }, { status: 400 });
    }

    const existing = await db.tenantThemeConfig.findUnique({ where: { tenantId } });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Theme config not found. Create theme config first.' }, { status: 404 });
    }

    const currentHomepage = parseJsonField(existing.homepageConfig, {});
    const updatedHomepage = {
      ...currentHomepage,
      ...(sections !== undefined && { sections }),
      ...(layout !== undefined && { layout }),
    };

    const config = await db.tenantThemeConfig.update({
      where: { tenantId },
      data: { homepageConfig: JSON.stringify(updatedHomepage) },
    });

    return NextResponse.json({
      success: true,
      data: { ...config, homepageConfig: parseJsonField(config.homepageConfig, {}) },
    });
  } catch (error) {
    console.error('Error updating homepage config:', error);
    return NextResponse.json({ success: false, error: 'Failed to update homepage config' }, { status: 500 });
  }
}

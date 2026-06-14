import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseJsonField(value: string | null | undefined, fallback: any = null) {
  if (!value) return fallback;
  try { return JSON.parse(value); } catch { return fallback; }
}

export async function GET(request: NextRequest) {
  try {
    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');
    if (!tenantId) {
      return NextResponse.json({ success: false, error: 'Tenant ID is required (x-tenant-id header or tenantId query param)' }, { status: 400 });
    }

    let config = await db.tenantThemeConfig.findUnique({ where: { tenantId } });
    if (!config) {
      config = await db.tenantThemeConfig.create({
        data: { tenantId },
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        ...config,
        sections: parseJsonField(config.sections, {}),
        headerConfig: parseJsonField(config.headerConfig, {}),
        footerConfig: parseJsonField(config.footerConfig, {}),
        homepageConfig: parseJsonField(config.homepageConfig, {}),
      },
    });
  } catch (error) {
    console.error('Error fetching tenant theme config:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch tenant theme config' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');
    if (!tenantId) {
      return NextResponse.json({ success: false, error: 'Tenant ID is required' }, { status: 400 });
    }

    const body = await request.json();
    const allowedFields = ['themeId', 'primaryColor', 'secondaryColor', 'accentColor', 'backgroundColor', 'textColor', 'fontFamily', 'headingFont', 'borderRadius', 'layoutStyle', 'headerStyle', 'footerStyle', 'customCSS', 'customJS'];
    const data: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) data[field] = body[field];
    }
    if (body.sections) data.sections = JSON.stringify(body.sections);
    if (body.headerConfig) data.headerConfig = JSON.stringify(body.headerConfig);
    if (body.footerConfig) data.footerConfig = JSON.stringify(body.footerConfig);
    if (body.homepageConfig) data.homepageConfig = JSON.stringify(body.homepageConfig);

    const config = await db.tenantThemeConfig.upsert({
      where: { tenantId },
      update: data,
      create: { tenantId, ...data },
    });

    return NextResponse.json({ success: true, data: config });
  } catch (error) {
    console.error('Error updating tenant theme config:', error);
    return NextResponse.json({ success: false, error: 'Failed to update tenant theme config' }, { status: 500 });
  }
}

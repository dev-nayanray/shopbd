import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const tenantId = request.headers.get('x-tenant-id') || new URL(request.url).searchParams.get('tenantId');
    if (!tenantId) {
      return NextResponse.json({ success: false, error: 'Tenant ID is required' }, { status: 400 });
    }

    const existing = await db.tenantThemeConfig.findUnique({ where: { tenantId } });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Theme config not found' }, { status: 404 });
    }

    const config = await db.tenantThemeConfig.update({
      where: { tenantId },
      data: {
        themeId: 'default',
        primaryColor: '#f59e0b',
        secondaryColor: '#10b981',
        accentColor: '#8b5cf6',
        backgroundColor: '#ffffff',
        textColor: '#1f2937',
        fontFamily: 'Inter',
        headingFont: 'Inter',
        borderRadius: '8px',
        layoutStyle: 'fullwidth',
        headerStyle: 'standard',
        footerStyle: 'standard',
        customCSS: null,
        customJS: null,
        sections: '{}',
        headerConfig: '{}',
        footerConfig: '{}',
        homepageConfig: '{}',
      },
    });

    return NextResponse.json({ success: true, data: config });
  } catch (error) {
    console.error('Error resetting theme config:', error);
    return NextResponse.json({ success: false, error: 'Failed to reset theme config' }, { status: 500 });
  }
}

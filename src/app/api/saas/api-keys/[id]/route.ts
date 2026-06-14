import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const apiKey = await db.apiKey.findUnique({ where: { id } });
    if (!apiKey) {
      return NextResponse.json({ success: false, error: 'API key not found' }, { status: 404 });
    }

    await db.apiKey.update({ where: { id }, data: { isActive: false } });
    return NextResponse.json({ success: true, data: { message: 'API key revoked' } });
  } catch (error) {
    console.error('Error revoking API key:', error);
    return NextResponse.json({ success: false, error: 'Failed to revoke API key' }, { status: 500 });
  }
}

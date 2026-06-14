import { randomBytes } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const apiKey = await db.apiKey.findUnique({ where: { id } });
    if (!apiKey) {
      return NextResponse.json({ success: false, error: 'API key not found' }, { status: 404 });
    }

    if (!apiKey.isActive) {
      return NextResponse.json({ success: false, error: 'Cannot rotate a revoked API key' }, { status: 400 });
    }

    const newKey = `sk_${apiKey.type === 'public' ? 'pub' : apiKey.type === 'secret' ? 'sec' : 'prv'}_${randomBytes(24).toString('hex')}`;

    const updated = await db.apiKey.update({
      where: { id },
      data: { key: newKey },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: updated.id,
        name: updated.name,
        key: newKey,
        type: updated.type,
      },
    });
  } catch (error) {
    console.error('Error rotating API key:', error);
    return NextResponse.json({ success: false, error: 'Failed to rotate API key' }, { status: 500 });
  }
}

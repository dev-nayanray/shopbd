import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const regions = await db.regionConfig.findMany({ orderBy: { regionName: 'asc' } });
    return NextResponse.json({ regions });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch region data' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const region = await db.regionConfig.create({ data: body });
    return NextResponse.json(region, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create region' }, { status: 500 });
  }
}

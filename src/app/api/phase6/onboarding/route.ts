import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const wizards = await db.onboardingWizard.findMany({ orderBy: { createdAt: 'desc' }, take: 20 });
    return NextResponse.json({ wizards, total: wizards.length });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch onboarding data' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const wizard = await db.onboardingWizard.create({ data: body });
    return NextResponse.json(wizard, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create onboarding wizard' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, ...data } = body;
    const wizard = await db.onboardingWizard.update({ where: { id }, data });
    return NextResponse.json(wizard);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update onboarding wizard' }, { status: 500 });
  }
}

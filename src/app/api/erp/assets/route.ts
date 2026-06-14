import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category') || '';
    const status = searchParams.get('status') || '';

    const where: Record<string, unknown> = {};
    if (category) where.category = category;
    if (status) where.status = status;

    const assets = await db.asset.findMany({
      where,
      orderBy: { purchaseDate: 'desc' },
    });

    // Calculate depreciation for each asset
    const assetsWithDep = assets.map((asset) => {
      const yearsOwned = Math.max(
        0,
        (Date.now() - new Date(asset.purchaseDate).getTime()) / (1000 * 60 * 60 * 24 * 365)
      );
      const annualDepreciation = asset.depreciationRate > 0
        ? asset.purchaseCost * (asset.depreciationRate / 100)
        : asset.usefulLifeYears > 0
          ? asset.purchaseCost / asset.usefulLifeYears
          : 0;
      const totalDepreciation = Math.min(annualDepreciation * yearsOwned, asset.purchaseCost);
      const bookValue = asset.purchaseCost - totalDepreciation;

      return {
        ...asset,
        annualDepreciation: Math.round(annualDepreciation * 100) / 100,
        totalDepreciation: Math.round(totalDepreciation * 100) / 100,
        bookValue: Math.round(bookValue * 100) / 100,
      };
    });

    // Summary
    const totalPurchaseCost = assets.reduce((s, a) => s + a.purchaseCost, 0);
    const totalCurrentvalue = assets.reduce((s, a) => s + a.currentValue, 0);

    return NextResponse.json({
      assets: assetsWithDep,
      total: assets.length,
      summary: {
        totalPurchaseCost,
        totalCurrentValue: totalCurrentvalue,
        totalAssets: assets.length,
        activeAssets: assets.filter((a) => a.status === 'active').length,
      },
    });
  } catch (error) {
    console.error('ERP assets GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch assets' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const asset = await db.asset.create({
      data: {
        tenantId: body.tenantId || null,
        name: body.name,
        category: body.category,
        purchaseDate: new Date(body.purchaseDate),
        purchaseCost: body.purchaseCost,
        currentValue: body.currentValue || body.purchaseCost,
        depreciationRate: body.depreciationRate || 0,
        usefulLifeYears: body.usefulLifeYears || 5,
        location: body.location || null,
        custodianId: body.custodianId || null,
        status: body.status || 'active',
      },
    });
    return NextResponse.json(asset, { status: 201 });
  } catch (error) {
    console.error('ERP asset POST error:', error);
    return NextResponse.json({ error: 'Failed to create asset' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, action } = body;

    if (!id) return NextResponse.json({ error: 'Asset ID is required' }, { status: 400 });

    if (action === 'calculate_depreciation') {
      const asset = await db.asset.findUnique({ where: { id } });
      if (!asset) return NextResponse.json({ error: 'Asset not found' }, { status: 404 });

      const yearsOwned = Math.max(
        0,
        (Date.now() - new Date(asset.purchaseDate).getTime()) / (1000 * 60 * 60 * 24 * 365)
      );
      const annualDepreciation = asset.depreciationRate > 0
        ? asset.purchaseCost * (asset.depreciationRate / 100)
        : asset.usefulLifeYears > 0
          ? asset.purchaseCost / asset.usefulLifeYears
          : 0;
      const totalDepreciation = Math.min(annualDepreciation * yearsOwned, asset.purchaseCost);
      const bookValue = asset.purchaseCost - totalDepreciation;

      const updated = await db.asset.update({
        where: { id },
        data: { currentValue: Math.round(bookValue * 100) / 100 },
      });

      return NextResponse.json({
        asset: updated,
        depreciation: {
          annualDepreciation: Math.round(annualDepreciation * 100) / 100,
          totalDepreciation: Math.round(totalDepreciation * 100) / 100,
          bookValue: Math.round(bookValue * 100) / 100,
        },
      });
    }

    // General update
    const updated = await db.asset.update({
      where: { id },
      data: {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.category !== undefined && { category: body.category }),
        ...(body.currentValue !== undefined && { currentValue: body.currentValue }),
        ...(body.depreciationRate !== undefined && { depreciationRate: body.depreciationRate }),
        ...(body.location !== undefined && { location: body.location }),
        ...(body.status !== undefined && { status: body.status }),
        ...(body.custodianId !== undefined && { custodianId: body.custodianId }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('ERP asset PUT error:', error);
    return NextResponse.json({ error: 'Failed to update asset' }, { status: 500 });
  }
}

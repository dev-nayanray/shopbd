import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const zones = await db.shippingZone.findMany({
      include: { methods: true },
      orderBy: { createdAt: 'desc' },
    });

    const formattedZones = zones.map((zone) => ({
      id: zone.id,
      name: zone.name,
      regions: JSON.parse(zone.regions || '[]'),
      isActive: zone.isActive,
      methods: zone.methods.map((m) => ({
        id: m.id,
        name: m.name,
        type: m.type,
        cost: m.cost,
        minOrderAmount: m.minOrderAmount,
        maxWeight: m.maxWeight,
        estimatedDays: m.estimatedDays,
        isActive: m.isActive,
      })),
      createdAt: zone.createdAt,
    }));

    return NextResponse.json({
      success: true,
      data: formattedZones,
    });
  } catch (error) {
    console.error('Error fetching shipping zones:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch shipping zones' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, regions, methods, isActive } = body;

    if (!name || !regions || regions.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Name and regions are required' },
        { status: 400 }
      );
    }

    const zone = await db.shippingZone.create({
      data: {
        name,
        regions: JSON.stringify(regions),
        isActive: isActive !== false,
      },
    });

    // Create shipping methods if provided
    if (methods && Array.isArray(methods)) {
      for (const method of methods) {
        if (method.name) {
          await db.shippingMethod.create({
            data: {
              zoneId: zone.id,
              name: method.name,
              type: method.type || 'flat_rate',
              cost: method.cost || 0,
              minOrderAmount: method.minOrderAmount || null,
              maxWeight: method.maxWeight || null,
              estimatedDays: method.estimatedDays || null,
              isActive: method.isActive !== false,
            },
          });
        }
      }
    }

    // Fetch the zone with methods to return
    const createdZone = await db.shippingZone.findUnique({
      where: { id: zone.id },
      include: { methods: true },
    });

    if (!createdZone) {
      return NextResponse.json({ success: false, error: 'Failed to create zone' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      data: {
        id: createdZone.id,
        name: createdZone.name,
        regions: JSON.parse(createdZone.regions || '[]'),
        isActive: createdZone.isActive,
        methods: createdZone.methods,
        createdAt: createdZone.createdAt,
      },
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating shipping zone:', error);
    return NextResponse.json({ success: false, error: 'Failed to create shipping zone' }, { status: 500 });
  }
}

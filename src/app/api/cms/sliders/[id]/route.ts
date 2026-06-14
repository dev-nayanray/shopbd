import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const slider = await db.slider.findUnique({
      where: { id },
      include: { items: { orderBy: { sortOrder: 'asc' } } },
    });
    if (!slider) {
      return NextResponse.json({ success: false, error: 'Slider not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: slider });
  } catch (error) {
    console.error('Error fetching slider:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch slider' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, position, isActive, autoPlay, interval, items } = body;

    const data: Record<string, unknown> = {};
    if (name !== undefined) data.name = name;
    if (position !== undefined) data.position = position;
    if (isActive !== undefined) data.isActive = isActive;
    if (autoPlay !== undefined) data.autoPlay = autoPlay;
    if (interval !== undefined) data.interval = interval;

    // If items are provided, replace them
    if (items && Array.isArray(items)) {
      // Delete existing items
      await db.sliderItem.deleteMany({ where: { sliderId: id } });
      // Create new items
      data.items = {
        create: items.map((item: Record<string, unknown>, index: number) => ({
          image: item.image as string,
          title: (item.title as string) || null,
          subtitle: (item.subtitle as string) || null,
          link: (item.link as string) || null,
          altText: (item.altText as string) || null,
          sortOrder: (item.sortOrder as number) || index,
          isActive: item.isActive !== undefined ? (item.isActive as boolean) : true,
          target: (item.target as string) || '_self',
        })),
      };
    }

    const slider = await db.slider.update({
      where: { id },
      data,
      include: { items: { orderBy: { sortOrder: 'asc' } } },
    });

    return NextResponse.json({ success: true, data: slider, message: 'Slider updated' });
  } catch (error) {
    console.error('Error updating slider:', error);
    return NextResponse.json({ success: false, error: 'Failed to update slider' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await db.slider.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Slider deleted successfully' });
  } catch (error) {
    console.error('Error deleting slider:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete slider' }, { status: 500 });
  }
}

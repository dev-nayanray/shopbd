import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, slug, parentId, description, image, isActive } = body;

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (slug !== undefined) updateData.slug = slug;
    if (parentId !== undefined) updateData.parentId = parentId || null;
    if (description !== undefined) updateData.description = description;
    if (image !== undefined) updateData.image = image;
    if (isActive !== undefined) updateData.isActive = isActive;

    const category = await db.category.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ category, message: 'Category updated successfully' });
  } catch (error) {
    console.error('Error updating category:', error);
    return NextResponse.json({ error: 'Failed to update category' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const { reassignTo } = body;

    // If reassignTo is specified, move products to that category
    if (reassignTo && reassignTo !== 'none') {
      await db.product.updateMany({
        where: { categoryId: id },
        data: { categoryId: reassignTo },
      });
    } else {
      // Set products to uncategorized
      await db.product.updateMany({
        where: { categoryId: id },
        data: { categoryId: null },
      });
    }

    // Move children to parent or make them top-level
    const category = await db.category.findUnique({ where: { id } });
    await db.category.updateMany({
      where: { parentId: id },
      data: { parentId: category?.parentId || null },
    });

    // Delete the category
    await db.category.delete({ where: { id } });

    return NextResponse.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Error deleting category:', error);
    return NextResponse.json({ error: 'Failed to delete category' }, { status: 500 });
  }
}

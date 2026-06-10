import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { saveImageUpload } from '@/lib/upload';

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await ctx.params;
    const classId = Number(id);

    const existing = await prisma.class.findUnique({ where: { id: classId } });
    if (!existing) {
      return NextResponse.json({ error: 'Class not found.' }, { status: 404 });
    }

    const form = await req.formData();
    const file = form.get('file');
    const layoutRaw = form.get('layout');

    let designUrl = existing.designUrl;
    if (file instanceof File && file.size > 0) {
      designUrl = await saveImageUpload(file, 'designs');
    }

    if (!designUrl) {
      return NextResponse.json({ error: 'A design image is required.' }, { status: 400 });
    }

    let designLayout = existing.designLayout;
    if (typeof layoutRaw === 'string') {
      designLayout = JSON.parse(layoutRaw);
    }

    const updated = await prisma.class.update({
      where: { id: classId },
      data: { designUrl, designLayout: designLayout ?? undefined },
    });

    return NextResponse.json(updated);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

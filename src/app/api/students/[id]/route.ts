import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { saveImageUpload } from '@/lib/upload';

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await ctx.params;
    const studentDbId = Number(id);

    const existing = await prisma.student.findUnique({ where: { id: studentDbId } });
    if (!existing) {
      return NextResponse.json({ error: 'Student not found.' }, { status: 404 });
    }

    const form = await req.formData();

    const name = String(form.get('name') ?? '').trim();
    const rollNumber = String(form.get('rollNumber') ?? '').trim();
    const rfidTag = String(form.get('rfidTag') ?? '').trim();
    const classId = Number(form.get('classId'));
    const active = String(form.get('active') ?? 'true') === 'true';

    if (!name || !rollNumber || !classId) {
      return NextResponse.json(
        { error: 'Name, roll number and class are required.' },
        { status: 400 }
      );
    }

    const photo = form.get('photo');
    let photoUrl = existing.photoUrl;
    if (photo instanceof File && photo.size > 0) {
      photoUrl = await saveImageUpload(photo, 'photos');
    }

    const updated = await prisma.student.update({
      where: { id: studentDbId },
      data: {
        name,
        rollNumber,
        rfidTag: rfidTag || null,
        classId,
        active,
        photoUrl,
      },
    });

    return NextResponse.json(updated);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await ctx.params;
    await prisma.student.delete({ where: { id: Number(id) } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Student not found.' }, { status: 404 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { saveImageUpload } from '@/lib/upload';
import { formatStudentId, parseStudentId } from '@/lib/studentId';

async function nextStudentId(): Promise<string> {
  const last = await prisma.student.findFirst({
    orderBy: { id: 'desc' },
    select: { studentId: true },
  });
  return formatStudentId(last ? parseStudentId(last.studentId) + 1 : 1);
}

export async function GET(req: NextRequest) {
  const classIdParam = req.nextUrl.searchParams.get('classId');
  const classId = classIdParam ? Number(classIdParam) : undefined;

  const students = await prisma.student.findMany({
    where: classId ? { classId } : undefined,
    orderBy: { rollNumber: 'asc' },
  });

  return NextResponse.json(students);
}

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();

    const name = String(form.get('name') ?? '').trim();
    const rollNumber = String(form.get('rollNumber') ?? '').trim();
    const rfidTag = String(form.get('rfidTag') ?? '').trim();
    const classId = Number(form.get('classId'));

    if (!name || !rollNumber || !classId) {
      return NextResponse.json(
        { error: 'Name, roll number and class are required.' },
        { status: 400 }
      );
    }

    const photo = form.get('photo');
    let photoUrl: string | null = null;
    if (photo instanceof File && photo.size > 0) {
      photoUrl = await saveImageUpload(photo, 'photos');
    }

    const student = await prisma.student.create({
      data: {
        studentId: await nextStudentId(),
        name,
        rollNumber,
        rfidTag: rfidTag || null,
        photoUrl,
        classId,
      },
    });

    return NextResponse.json(student, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

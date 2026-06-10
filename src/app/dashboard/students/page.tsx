import { prisma } from '@/lib/prisma';
import StudentsView from '@/app/components/StudentsView';
import { StudentWithClassDTO } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function StudentsPage() {
  const [students, classes] = await Promise.all([
    prisma.student.findMany({
      include: { class: { select: { name: true, code: true } } },
      orderBy: { id: 'asc' },
    }),
    prisma.class.findMany({
      select: { id: true, name: true, code: true },
      orderBy: { name: 'asc' },
    }),
  ]);

  const studentDtos: StudentWithClassDTO[] = students.map((s) => ({
    id: s.id,
    studentId: s.studentId,
    name: s.name,
    rollNumber: s.rollNumber,
    active: s.active,
    photoUrl: s.photoUrl,
    rfidTag: s.rfidTag,
    printedAt: s.printedAt?.toISOString() ?? null,
    classId: s.classId,
    className: s.class.name,
    classCode: s.class.code,
  }));

  return <StudentsView students={studentDtos} classes={classes} />;
}

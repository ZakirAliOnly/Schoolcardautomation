import { prisma } from '@/lib/prisma';
import ClassesView from '@/app/components/ClassesView';
import { ClassDTO, DesignLayout } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function ClassesPage() {
  const [classes, totalStudents, printedCount] = await Promise.all([
    prisma.class.findMany({
      include: { _count: { select: { students: true } } },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.student.count(),
    prisma.student.count({ where: { printedAt: { not: null } } }),
  ]);

  const classDtos: ClassDTO[] = classes.map((c) => ({
    id: c.id,
    name: c.name,
    code: c.code,
    designUrl: c.designUrl,
    designLayout: (c.designLayout as unknown as DesignLayout) ?? null,
    studentCount: c._count.students,
  }));

  return (
    <ClassesView
      classes={classDtos}
      totalStudents={totalStudents}
      designCount={classDtos.filter((c) => c.designUrl).length}
      printedCount={printedCount}
    />
  );
}

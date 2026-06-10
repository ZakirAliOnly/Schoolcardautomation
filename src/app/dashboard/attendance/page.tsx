import { prisma } from '@/lib/prisma';
import { fillAbsents } from '@/lib/attendance';
import AttendanceView, { AttendanceRowDTO } from '@/app/components/AttendanceView';
import type { Prisma } from '@/generated/prisma/client';

export const dynamic = 'force-dynamic';

const PER_PAGE = 10;

interface SearchParams {
  date?: string;
  classId?: string;
  month?: string;
  page?: string;
}

function parseDateParam(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
}

export default async function AttendancePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const dateParam = sp.date ?? '';
  const classParam = sp.classId ?? '';
  const monthParam = sp.month ?? '';
  const page = Math.max(1, Number(sp.page) || 1);

  // Lazily auto-mark absents: always for today, plus the viewed date if any
  await fillAbsents(new Date());
  const filterDate = dateParam ? parseDateParam(dateParam) : null;
  if (filterDate) await fillAbsents(filterDate);

  // Build the filter
  const where: Prisma.AttendanceWhereInput = {};
  if (filterDate) {
    where.date = filterDate;
  } else if (/^\d{4}-\d{2}$/.test(monthParam)) {
    const [y, m] = monthParam.split('-').map(Number);
    where.date = {
      gte: new Date(Date.UTC(y, m - 1, 1)),
      lt: new Date(Date.UTC(y, m, 1)),
    };
  }
  if (classParam) {
    where.student = { classId: Number(classParam) };
  }

  const [records, total, present, late, absent, classes] = await Promise.all([
    prisma.attendance.findMany({
      where,
      include: {
        student: {
          select: {
            name: true,
            studentId: true,
            photoUrl: true,
            class: { select: { code: true } },
          },
        },
      },
      orderBy: [{ date: 'desc' }, { checkInAt: 'desc' }],
      take: PER_PAGE,
      skip: (page - 1) * PER_PAGE,
    }),
    prisma.attendance.count({ where }),
    prisma.attendance.count({ where: { ...where, status: 'PRESENT' } }),
    prisma.attendance.count({ where: { ...where, status: 'LATE' } }),
    prisma.attendance.count({ where: { ...where, status: 'ABSENT' } }),
    prisma.class.findMany({
      select: { id: true, name: true, code: true },
      orderBy: { name: 'asc' },
    }),
  ]);

  const rows: AttendanceRowDTO[] = records.map((r) => ({
    id: r.id,
    studentName: r.student.name,
    studentCode: r.student.studentId,
    photoUrl: r.student.photoUrl,
    classCode: r.student.class.code,
    date: r.date.toISOString(),
    checkInAt: r.checkInAt?.toISOString() ?? null,
    checkOutAt: r.checkOutAt?.toISOString() ?? null,
    status: r.status,
  }));

  return (
    <AttendanceView
      rows={rows}
      stats={{ present, late, absent, total }}
      classes={classes}
      filters={{ date: dateParam, classId: classParam, month: monthParam }}
      page={page}
      totalPages={Math.max(1, Math.ceil(total / PER_PAGE))}
      totalRecords={total}
    />
  );
}

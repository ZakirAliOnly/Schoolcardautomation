import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateClassCode } from '@/lib/classCode';

export async function GET() {
  const classes = await prisma.class.findMany({
    include: { _count: { select: { students: true } } },
    orderBy: { createdAt: 'asc' },
  });

  return NextResponse.json(
    classes.map((c) => ({
      id: c.id,
      name: c.name,
      code: c.code,
      designUrl: c.designUrl,
      designLayout: c.designLayout,
      studentCount: c._count.students,
    }))
  );
}

export async function POST(req: NextRequest) {
  try {
    const { name } = await req.json();

    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json({ error: 'Class name is required.' }, { status: 400 });
    }

    // Retry on the rare code collision
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = generateClassCode();
      const exists = await prisma.class.findUnique({ where: { code } });
      if (exists) continue;

      const created = await prisma.class.create({
        data: { name: name.trim(), code },
      });
      return NextResponse.json(created, { status: 201 });
    }

    return NextResponse.json({ error: 'Could not generate a unique class code.' }, { status: 500 });
  } catch {
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}

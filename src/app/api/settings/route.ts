import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export async function GET() {
  return NextResponse.json(await getSettings());
}

export async function PATCH(req: NextRequest) {
  try {
    const { startTime, lateCutoff, endTime } = await req.json();

    for (const t of [startTime, lateCutoff, endTime]) {
      if (typeof t !== 'string' || !TIME_PATTERN.test(t)) {
        return NextResponse.json(
          { error: 'All times must be in HH:mm format.' },
          { status: 400 }
        );
      }
    }

    await getSettings(); // ensure the row exists
    const updated = await prisma.schoolSetting.update({
      where: { id: 1 },
      data: { startTime, lateCutoff, endTime },
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}

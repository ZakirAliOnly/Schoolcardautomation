import { NextResponse } from 'next/server';
import { fillAbsents } from '@/lib/attendance';

export async function POST() {
  try {
    const filled = await fillAbsents(new Date());
    return NextResponse.json({ success: true, absentsFilled: filled });
  } catch {
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}

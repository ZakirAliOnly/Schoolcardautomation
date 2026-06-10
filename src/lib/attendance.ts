import { prisma } from '@/lib/prisma';
import { getSettings, parseTimeToMinutes } from '@/lib/settings';

/** Taps within this window of the previous one are treated as accidental re-reads. */
const DEBOUNCE_MS = 2 * 60 * 1000;

/**
 * The calendar day of a timestamp, stored as UTC midnight so the @db.Date
 * column always holds the local date regardless of timezone offset.
 */
export function dateKey(d: Date): Date {
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
}

function minutesOfDay(d: Date): number {
  return d.getHours() * 60 + d.getMinutes();
}

export type TapResult =
  | { ok: true; action: 'check-in' | 'check-out' | 'debounced'; studentName: string }
  | { ok: false; reason: 'unknown-card' | 'inactive' | 'empty' };

/**
 * Core tap logic:
 * - first tap of the day  -> check-in  (after late cutoff = LATE)
 * - second tap            -> check-out (before end time  = LEFT_EARLY)
 * - further taps          -> move check-out later, recompute status
 */
export async function recordTap(uid: string, tappedAt: Date): Promise<TapResult> {
  const tag = uid.trim();
  if (!tag) return { ok: false, reason: 'empty' };

  const student = await prisma.student.findFirst({ where: { rfidTag: tag } });
  if (!student) {
    await prisma.unknownTap.create({ data: { uid: tag, tappedAt } });
    return { ok: false, reason: 'unknown-card' };
  }
  if (!student.active) return { ok: false, reason: 'inactive' };

  const settings = await getSettings();
  const lateCutoff = parseTimeToMinutes(settings.lateCutoff);
  const endTime = parseTimeToMinutes(settings.endTime);

  const date = dateKey(tappedAt);
  const tapMinutes = minutesOfDay(tappedAt);

  const existing = await prisma.attendance.findUnique({
    where: { studentId_date: { studentId: student.id, date } },
  });

  // First tap of the day — check-in
  if (!existing || !existing.checkInAt) {
    const status = tapMinutes > lateCutoff ? 'LATE' : 'PRESENT';
    if (existing) {
      // Row was auto-filled as ABSENT but the student showed up after all
      await prisma.attendance.update({
        where: { id: existing.id },
        data: { checkInAt: tappedAt, status },
      });
    } else {
      await prisma.attendance.create({
        data: { studentId: student.id, date, checkInAt: tappedAt, status },
      });
    }
    return { ok: true, action: 'check-in', studentName: student.name };
  }

  // Ignore accidental double-taps
  const lastTap = existing.checkOutAt ?? existing.checkInAt;
  if (tappedAt.getTime() - lastTap.getTime() < DEBOUNCE_MS) {
    return { ok: true, action: 'debounced', studentName: student.name };
  }

  // Check-out (or a later re-exit) — last exit of the day wins
  const base = minutesOfDay(existing.checkInAt) > lateCutoff ? 'LATE' : 'PRESENT';
  await prisma.attendance.update({
    where: { id: existing.id },
    data: {
      checkOutAt: tappedAt,
      status: tapMinutes < endTime ? 'LEFT_EARLY' : base,
    },
  });
  return { ok: true, action: 'check-out', studentName: student.name };
}

/**
 * Marks every active student with no record on the given day as ABSENT.
 * Only runs once that day's end time has passed; returns how many were filled.
 */
export async function fillAbsents(forDate: Date): Promise<number> {
  const settings = await getSettings();
  const date = dateKey(forDate);

  const endOfDay = new Date(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    Math.floor(parseTimeToMinutes(settings.endTime) / 60),
    parseTimeToMinutes(settings.endTime) % 60
  );
  if (Date.now() < endOfDay.getTime()) return 0;

  const missing = await prisma.student.findMany({
    where: { active: true, attendance: { none: { date } } },
    select: { id: true },
  });
  if (missing.length === 0) return 0;

  await prisma.attendance.createMany({
    data: missing.map((s) => ({ studentId: s.id, date, status: 'ABSENT' as const })),
    skipDuplicates: true,
  });
  return missing.length;
}

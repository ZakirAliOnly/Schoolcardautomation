import { prisma } from '@/lib/prisma';

/** Returns the school timing settings, creating the default row on first use. */
export async function getSettings() {
  return prisma.schoolSetting.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });
}

/** Parses "HH:mm" into minutes since midnight. */
export function parseTimeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

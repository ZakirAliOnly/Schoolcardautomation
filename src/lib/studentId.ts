const PREFIX = 'STU-';

/** Builds STU-001 style IDs; pads to 3 digits, grows naturally past 999. */
export function formatStudentId(n: number): string {
  return `${PREFIX}${String(n).padStart(3, '0')}`;
}

/** Extracts the numeric part of an existing student ID, or 0 if unparsable. */
export function parseStudentId(studentId: string): number {
  const n = Number(studentId.replace(PREFIX, ''));
  return Number.isFinite(n) ? n : 0;
}

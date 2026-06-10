import { NextRequest } from 'next/server';
import { recordTap } from '@/lib/attendance';

export const dynamic = 'force-dynamic';

/**
 * ZKTeco ADMS / iClock push endpoint.
 * Configure on the device: Comm. > Cloud Server Setting > this PC's IP + port.
 * The device then POSTs attendance logs here on every tap.
 */

// Initial handshake — the device asks for server options
export async function GET() {
  return new Response('OK', { status: 200 });
}

// Attendance data push: table=ATTLOG, one tap per line:
// <pin>\t<YYYY-MM-DD HH:mm:ss>\t<status>\t<verify>...
export async function POST(req: NextRequest) {
  const table = req.nextUrl.searchParams.get('table');
  const body = await req.text();

  if (table === 'ATTLOG') {
    const lines = body.split('\n').filter((l) => l.trim());
    for (const line of lines) {
      const [pin, timestamp] = line.split('\t');
      if (!pin || !timestamp) continue;

      const tappedAt = new Date(timestamp.trim());
      if (Number.isNaN(tappedAt.getTime())) continue;

      await recordTap(pin.trim(), tappedAt);
    }
  }

  // Always acknowledge so the device clears its send queue (OPERLOG etc. included)
  return new Response('OK', { status: 200 });
}

export const dynamic = 'force-dynamic';

/**
 * ZKTeco devices poll this endpoint for pending server commands.
 * We have none, so always answer OK to keep the device connection healthy.
 */
export async function GET() {
  return new Response('OK', { status: 200 });
}

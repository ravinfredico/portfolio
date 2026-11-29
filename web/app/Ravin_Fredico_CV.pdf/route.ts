// The CV holds a phone number, so it is never in git or in the Docker image. On the VPS it lives in a mounted
// folder (deploy/private/Ravin_Fredico_CV.pdf -> /data/Ravin_Fredico_CV.pdf); CV_PATH overrides the location.
import { readFile } from 'node:fs/promises';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const pdf = await readFile(/*turbopackIgnore: true*/ process.env.CV_PATH || '/data/Ravin_Fredico_CV.pdf');
    return new Response(new Uint8Array(pdf), { headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="Ravin_Fredico_CV.pdf"',
      'Cache-Control': 'public, max-age=3600',
    } });
  } catch {
    return new Response('CV not available yet.', { status: 404, headers: { 'Content-Type': 'text/plain' } });
  }
}

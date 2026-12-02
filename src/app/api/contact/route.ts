// RONIT — Concept D · Next.js App Router POST /api/contact handler.
import { handleContactSubmission } from '@/lib/server/contact-handler';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  return handleContactSubmission(request);
}

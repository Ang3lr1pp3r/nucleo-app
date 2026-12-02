// Función de Vercel: POST /api/coach
// La clave GEMINI_API_KEY se configura en Vercel → Settings → Environment Variables.
import { handleCoach } from '../../server/handlers.js';

export const maxDuration = 60;

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'bad_request', message: 'El cuerpo no es JSON válido.' }, { status: 400 });
  }
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'anon';
  const out = await handleCoach(body, ip);
  return Response.json(out.body, { status: out.status });
}

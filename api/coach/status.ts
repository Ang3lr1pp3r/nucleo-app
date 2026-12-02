// Función de Vercel: GET /api/coach/status
import { coachStatus } from '../../server/handlers.js';

export function GET(): Response {
  return Response.json(coachStatus(), { headers: { 'Cache-Control': 'no-store' } });
}

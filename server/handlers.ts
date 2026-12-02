import { askCoach, coachAvailable, currentModel } from './coach.js';
import type { CoachRequest, CoachStatus } from '../src/lib/coachTypes.js';

/**
 * Lógica de la API del entrenador, independiente del servidor.
 * La usan tanto server.ts (Express, en local o AI Studio) como las
 * funciones de Vercel en api/.
 */

export interface HandlerResult {
  status: number;
  body: unknown;
}

// Límite sencillo por IP para no gastar la cuota de Gemini por error.
// En Vercel cada instancia lleva su propia cuenta; sirve como freno básico.
const hits = new Map<string, { n: number; reset: number }>();
const MAX_PER_MINUTE = 20;

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || h.reset < now) {
    hits.set(ip, { n: 1, reset: now + 60_000 });
    return false;
  }
  h.n += 1;
  return h.n > MAX_PER_MINUTE;
}

export function coachStatus(): CoachStatus {
  const available = coachAvailable();
  return { available, model: available ? currentModel() : undefined };
}

export async function handleCoach(raw: unknown, ip: string): Promise<HandlerResult> {
  if (rateLimited(ip)) {
    return { status: 429, body: { error: 'rate_limited', message: 'Demasiadas preguntas seguidas. Espera un minuto.' } };
  }
  const body = raw as CoachRequest;
  if (!body || typeof body.message !== 'string' || !body.message.trim() || !body.context || !Array.isArray(body.context.days)) {
    return { status: 400, body: { error: 'bad_request', message: 'Falta el mensaje o el contexto.' } };
  }
  if (!coachAvailable()) {
    return { status: 503, body: { error: 'no_key', message: 'El servidor no tiene configurada GEMINI_API_KEY.' } };
  }
  try {
    const out = await askCoach({ ...body, history: Array.isArray(body.history) ? body.history : [] });
    return { status: 200, body: out };
  } catch (err) {
    const status = (err as { status?: number }).status;
    console.error('[coach]', (err as Error)?.message ?? err);
    if (status === 429) return { status: 429, body: { error: 'quota', message: 'Se agotó la cuota de Gemini por ahora. Prueba más tarde.' } };
    if (status === 400 || status === 401 || status === 403) {
      return { status: 502, body: { error: 'gemini', message: 'Gemini rechazó la petición. Revisa que la clave sea válida.' } };
    }
    return { status: 502, body: { error: 'gemini', message: 'No se pudo contactar con Gemini. Inténtalo de nuevo.' } };
  }
}

import 'dotenv/config';
import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { askCoach, coachAvailable, currentModel } from './server/coach';
import type { CoachRequest } from './src/lib/coachTypes';

// .env.local tiene prioridad (es donde AI Studio y el README indican poner la clave).
dotenv.config({ path: '.env.local', override: true });

const isProd = process.env.NODE_ENV === 'production' || process.argv.includes('--prod');
const port = Number(process.env.PORT) || 3000;

async function main() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '300kb' }));

  // Límite sencillo por IP para no gastar la cuota de Gemini por error.
  const hits = new Map<string, { n: number; reset: number }>();
  const rateLimit: express.RequestHandler = (req, res, next) => {
    const key = req.ip ?? 'anon';
    const now = Date.now();
    const h = hits.get(key);
    if (!h || h.reset < now) {
      hits.set(key, { n: 1, reset: now + 60_000 });
      return next();
    }
    h.n += 1;
    if (h.n > 20) return res.status(429).json({ error: 'rate_limited', message: 'Demasiadas preguntas seguidas. Espera un minuto.' });
    next();
  };

  app.get('/api/coach/status', (_req, res) => {
    res.json({ available: coachAvailable(), model: coachAvailable() ? currentModel() : undefined });
  });

  app.post('/api/coach', rateLimit, async (req, res) => {
    const body = req.body as CoachRequest;
    if (!body || typeof body.message !== 'string' || !body.message.trim() || !body.context) {
      return res.status(400).json({ error: 'bad_request', message: 'Falta el mensaje o el contexto.' });
    }
    if (!coachAvailable()) {
      return res.status(503).json({ error: 'no_key', message: 'El servidor no tiene configurada GEMINI_API_KEY.' });
    }
    try {
      const out = await askCoach({ ...body, history: Array.isArray(body.history) ? body.history : [] });
      res.json(out);
    } catch (err) {
      const status = (err as { status?: number }).status;
      console.error('[coach]', (err as Error)?.message ?? err);
      if (status === 429) return res.status(429).json({ error: 'quota', message: 'Se agotó la cuota de Gemini por ahora. Prueba más tarde.' });
      if (status === 400 || status === 403) return res.status(502).json({ error: 'gemini', message: 'Gemini rechazó la petición. Revisa que la clave sea válida.' });
      res.status(502).json({ error: 'gemini', message: 'No se pudo contactar con Gemini. Inténtalo de nuevo.' });
    }
  });

  if (!isProd) {
    const { createServer } = await import('vite');
    const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  } else {
    const dist = path.resolve(process.cwd(), 'dist');
    app.use(express.static(dist, { index: false, maxAge: '1h' }));
    app.get('*', (_req, res) => {
      const index = path.join(dist, 'index.html');
      if (fs.existsSync(index)) res.sendFile(index);
      else res.status(500).send('Falta compilar la app: ejecuta npm run build.');
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Núcleo en http://localhost:${port} · entrenador IA ${coachAvailable() ? `activo (${currentModel()})` : 'sin clave'}`);
  });
}

main();

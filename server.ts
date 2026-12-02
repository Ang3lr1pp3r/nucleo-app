import 'dotenv/config';
import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { coachAvailable, currentModel } from './server/coach';
import { coachStatus, handleCoach } from './server/handlers';

// .env.local tiene prioridad (es donde AI Studio y el README indican poner la clave).
dotenv.config({ path: '.env.local', override: true });

const isProd = process.env.NODE_ENV === 'production' || process.argv.includes('--prod');
const port = Number(process.env.PORT) || 3000;

async function main() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '300kb' }));

  app.get('/api/coach/status', (_req, res) => {
    res.json(coachStatus());
  });

  app.post('/api/coach', async (req, res) => {
    const out = await handleCoach(req.body, req.ip ?? 'anon');
    res.status(out.status).json(out.body);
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

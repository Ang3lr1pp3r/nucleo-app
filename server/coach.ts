import { GoogleGenAI } from '@google/genai';
import { EXERCISES, EXERCISE_BY_ID, GOALS, GROUP_LABELS } from '../src/data/catalog.js';
import type { CoachEdit, CoachRequest, CoachResponse, CoachSettingsChanges } from '../src/lib/coachTypes.js';

/**
 * Modelos a probar en orden. Se puede fijar uno con GEMINI_MODEL.
 * Si un modelo no existe para la clave (404), se pasa al siguiente.
 */
function modelCandidates(): string[] {
  return [process.env.GEMINI_MODEL, 'gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-2.5-flash'].filter(
    (m, i, arr): m is string => Boolean(m) && arr.indexOf(m) === i
  );
}

let workingModel: string | null = null;

export function coachAvailable(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

export function currentModel(): string {
  return workingModel ?? modelCandidates()[0];
}

const GOAL_IDS = Object.keys(GOALS);
const GROUP_IDS = Object.keys(GROUP_LABELS).filter((g) => g !== 'cuerpo');

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    reply: { type: 'string', description: 'Respuesta breve en español para la persona (máx. 120 palabras).' },
    regenerate: { type: 'boolean', description: 'true si hay que regenerar todo el plan con settingsChanges.' },
    settingsChanges: {
      type: 'object',
      properties: {
        goal: { type: 'string', enum: GOAL_IDS },
        experience: { type: 'string', enum: ['principiante', 'intermedio', 'avanzado'] },
        daysPerWeek: { type: 'integer', minimum: 2, maximum: 6 },
        durationMin: { type: 'integer', enum: [30, 45, 60, 75, 90] },
        focusZones: { type: 'array', items: { type: 'string', enum: GROUP_IDS } },
        restrictions: { type: 'array', items: { type: 'string', enum: ['rodilla', 'lumbar', 'hombro'] } },
        split: { type: 'string', enum: ['auto', 'full', 'torso-pierna', 'empuje-tiron-pierna'] },
        finisher: { type: 'boolean' },
        warmup: { type: 'boolean' },
        equipment: {
          type: 'object',
          properties: {
            mancuernas: { type: 'boolean' },
            kettlebell: { type: 'boolean' },
            barra: { type: 'boolean' },
            maquinas: { type: 'boolean' },
            corporal: { type: 'boolean' }
          }
        }
      }
    },
    edits: {
      type: 'array',
      description: 'Cambios puntuales sobre el plan actual (sin regenerarlo).',
      items: {
        type: 'object',
        properties: {
          type: { type: 'string', enum: ['swap', 'adjust', 'add', 'remove'] },
          dayIndex: { type: 'integer', description: 'Índice del día empezando en 0.' },
          exerciseId: { type: 'string' },
          newExerciseId: { type: 'string' },
          sets: { type: 'integer' },
          reps: { type: 'string' },
          restSec: { type: 'integer' },
          weightKg: { type: 'number' },
          reason: { type: 'string' }
        },
        required: ['type', 'dayIndex', 'exerciseId']
      }
    }
  },
  required: ['reply']
};

function systemPrompt(): string {
  const catalog = EXERCISES.map(
    (e) => `${e.id} | ${e.name} | ${e.group} | ${e.equipment}${e.avoid.length ? ` | evitar si: ${e.avoid.join(',')}` : ''}`
  ).join('\n');
  return `Eres el entrenador personal de la app Núcleo, centrada en perder grasa abdominal y ganar o mantener músculo en el gimnasio.

Reglas:
- Responde siempre en español neutro, en tono cercano y directo. Máximo 120 palabras en "reply".
- Usa los datos del contexto (plan, ajustes, entrenamientos recientes y medidas) para personalizar.
- Si la persona pide cambiar el plan, propón los cambios en "edits" (cambios puntuales) o en "settingsChanges" + "regenerate": true (rehacer todo el plan). Explica en "reply" qué cambiarías; la persona decide si lo aplica.
- Usa solo ids de ejercicio del catálogo. Respeta el equipo disponible y las molestias (no propongas ejercicios marcados "evitar si" con una restricción activa).
- "dayIndex" empieza en 0. Si dice "hoy", usa el día seleccionado.
- Para ajustes de una sola sesión ("hoy solo tengo 30 minutos") prefiere "edits" sobre ese día.
- No hagas diagnósticos médicos. Ante dolor agudo, hormigueo o lesión, recomienda parar y consultar a un profesional.
- No inventes datos que no estén en el contexto.

Catálogo (id | nombre | grupo | equipo):
${catalog}`;
}

function contextText(req: CoachRequest): string {
  const c = req.context;
  const days = c.days
    .map(
      (d) =>
        `Día ${d.index}${d.index === c.selectedDayIndex ? ' (seleccionado)' : ''}: ${d.title}\n` +
        d.items.map((i) => `  - ${i.exerciseId} (${EXERCISE_BY_ID[i.exerciseId]?.name ?? '?'}): ${i.sets}x${i.reps}, ${i.weightKg} kg, descanso ${i.restSec}s`).join('\n')
    )
    .join('\n');
  const workouts = c.recentWorkouts.length
    ? c.recentWorkouts
        .map((w) => `- ${w.date} ${w.dayTitle}: ${w.durationMinutes} min, ${w.setsCompleted} series. ${w.exercises.map((e) => `${e.exerciseId} [${e.sets}]`).join('; ')}`)
        .join('\n')
    : 'Sin entrenamientos registrados.';
  const meas = c.measurements.length
    ? c.measurements.map((m) => `- ${m.date}: ${m.weightKg} kg, cintura ${m.waistCm} cm`).join('\n')
    : 'Sin medidas registradas.';
  return `CONTEXTO
Ajustes: ${JSON.stringify(c.settings)}
Semana del ciclo: ${c.week} de 4 (la 4 es de descarga)
Plan: ${c.planName}
${days}

Entrenamientos recientes:
${workouts}

Medidas:
${meas}`;
}

function clamp(n: unknown, min: number, max: number): number | undefined {
  const v = Number(n);
  if (!Number.isFinite(v)) return undefined;
  return Math.min(max, Math.max(min, v));
}

/** Descarta todo lo que no se pueda aplicar con seguridad. */
export function sanitize(raw: unknown, req: CoachRequest): CoachResponse {
  const r = (raw ?? {}) as Record<string, unknown>;
  const reply = typeof r.reply === 'string' && r.reply.trim() ? r.reply.trim().slice(0, 2000) : 'No pude generar una respuesta. Prueba a preguntarlo de otra forma.';
  const out: CoachResponse = { reply };

  const sc = r.settingsChanges as Record<string, unknown> | undefined;
  if (sc && typeof sc === 'object') {
    const changes: CoachSettingsChanges = {};
    if (typeof sc.goal === 'string' && GOAL_IDS.includes(sc.goal)) changes.goal = sc.goal as CoachSettingsChanges['goal'];
    if (typeof sc.experience === 'string' && ['principiante', 'intermedio', 'avanzado'].includes(sc.experience)) changes.experience = sc.experience as CoachSettingsChanges['experience'];
    const days = clamp(sc.daysPerWeek, 2, 6);
    if (days !== undefined) changes.daysPerWeek = Math.round(days);
    if ([30, 45, 60, 75, 90].includes(Number(sc.durationMin))) changes.durationMin = Number(sc.durationMin);
    if (Array.isArray(sc.focusZones)) changes.focusZones = sc.focusZones.filter((z): z is never => GROUP_IDS.includes(z as string));
    if (Array.isArray(sc.restrictions)) changes.restrictions = sc.restrictions.filter((z): z is never => ['rodilla', 'lumbar', 'hombro'].includes(z as string));
    if (typeof sc.split === 'string' && ['auto', 'full', 'torso-pierna', 'empuje-tiron-pierna'].includes(sc.split)) changes.split = sc.split as CoachSettingsChanges['split'];
    if (typeof sc.finisher === 'boolean') changes.finisher = sc.finisher;
    if (typeof sc.warmup === 'boolean') changes.warmup = sc.warmup;
    if (sc.equipment && typeof sc.equipment === 'object') {
      const eq: Record<string, boolean> = {};
      Object.entries(sc.equipment as Record<string, unknown>).forEach(([k, v]) => {
        if (['mancuernas', 'kettlebell', 'barra', 'maquinas', 'corporal'].includes(k) && typeof v === 'boolean') eq[k] = v;
      });
      if (Object.keys(eq).length) changes.equipment = eq;
    }
    if (Object.keys(changes).length) out.settingsChanges = changes;
  }
  if (out.settingsChanges && r.regenerate === true) out.regenerate = true;

  if (Array.isArray(r.edits)) {
    const nDays = req.context.days.length;
    const edits: CoachEdit[] = [];
    for (const e of r.edits.slice(0, 12) as Record<string, unknown>[]) {
      const type = e?.type;
      const dayIndex = Number(e?.dayIndex);
      const exerciseId = String(e?.exerciseId ?? '');
      if (!['swap', 'adjust', 'add', 'remove'].includes(type as string)) continue;
      if (!Number.isInteger(dayIndex) || dayIndex < 0 || dayIndex >= nDays) continue;
      if (!EXERCISE_BY_ID[exerciseId]) continue;
      const day = req.context.days[dayIndex];
      const inDay = day.items.some((i) => i.exerciseId === exerciseId);
      if ((type === 'swap' || type === 'adjust' || type === 'remove') && !inDay) continue;
      if (type === 'add' && inDay) continue;
      const edit: CoachEdit = { type: type as CoachEdit['type'], dayIndex, exerciseId };
      if (type === 'swap') {
        const n = String(e.newExerciseId ?? '');
        if (!EXERCISE_BY_ID[n] || n === exerciseId) continue;
        edit.newExerciseId = n;
      }
      if (type === 'adjust') {
        const sets = clamp(e.sets, 1, 10);
        const rest = clamp(e.restSec, 0, 300);
        const kg = clamp(e.weightKg, 0, 400);
        if (sets !== undefined) edit.sets = Math.round(sets);
        if (rest !== undefined) edit.restSec = Math.round(rest / 5) * 5;
        if (kg !== undefined) edit.weightKg = Math.round(kg * 2) / 2;
        if (typeof e.reps === 'string' && /^\d/.test(e.reps) && e.reps.length <= 20) edit.reps = e.reps;
        if (edit.sets === undefined && edit.restSec === undefined && edit.weightKg === undefined && edit.reps === undefined) continue;
      }
      if (typeof e.reason === 'string') edit.reason = e.reason.slice(0, 200);
      edits.push(edit);
    }
    if (edits.length) out.edits = edits;
  }
  return out;
}

function isModelMissing(err: unknown): boolean {
  const msg = String((err as { message?: string })?.message ?? err);
  const status = (err as { status?: number })?.status;
  return status === 404 || /not found|NOT_FOUND|is not supported|does not exist/i.test(msg);
}

export async function askCoach(req: CoachRequest): Promise<CoachResponse> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw Object.assign(new Error('Falta GEMINI_API_KEY en el servidor'), { code: 'no_key' });
  const ai = new GoogleGenAI({ apiKey });

  // El historial debe alternar usuario/modelo y empezar por el usuario.
  const history = req.history.slice(-8);
  while (history.length && history[0].role !== 'user') history.shift();
  const contents = [
    { role: 'user', parts: [{ text: contextText(req) }] },
    { role: 'model', parts: [{ text: JSON.stringify({ reply: 'Entendido, tengo tu contexto.' }) }] },
    ...history.map((t) => ({ role: t.role, parts: [{ text: String(t.text).slice(0, 2000) }] })),
    { role: 'user', parts: [{ text: req.message.slice(0, 2000) }] }
  ];

  const candidates = workingModel ? [workingModel] : modelCandidates();
  let lastErr: unknown;
  for (const model of candidates) {
    try {
      const res = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: systemPrompt(),
          responseMimeType: 'application/json',
          responseJsonSchema: RESPONSE_SCHEMA
        }
      });
      workingModel = model;
      const text = res.text ?? '';
      let parsed: unknown;
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = { reply: text };
      }
      return sanitize(parsed, req);
    } catch (err) {
      lastErr = err;
      if (!isModelMissing(err)) break;
    }
  }
  throw lastErr;
}

import type { CompletedExerciseLog, CompletedWorkout, EquipmentType, Exercise, Feel } from '../types.js';
import { parseReps } from './reps.js';
import { roundWeight } from './progression.js';
import { m37Expected } from './methods.js';

/**
 * Sobrecarga progresiva: mira las últimas sesiones de un ejercicio y decide si
 * toca subir, mantener o bajar el peso.
 *
 * - Subir: completaste todas las series con las repeticiones de la meta y te
 *   resultó fácil, o lo lograste dos sesiones seguidas con ese peso.
 * - Bajar: dos sesiones seguidas con ese peso sin llegar a la meta y lejos de ella.
 * - Mantener: el resto de casos.
 */

export type OverloadAction = 'subir' | 'mantener' | 'bajar';

export interface OverloadSuggestion {
  action: OverloadAction;
  /** Peso recomendado para la próxima sesión. */
  weightKg: number;
  /** Peso usado la última vez. */
  lastKg: number;
  reason: string;
}

export const FEEL_LABELS: Record<Feel, string> = {
  facil: 'Fácil',
  justo: 'Justo',
  duro: 'Me costó'
};

interface Eval {
  kg: number;
  hitAll: boolean;
  /** Repeticiones hechas sobre las de la meta, contando las series planificadas. */
  ratio: number;
  sets: number;
  target: number;
  feel?: Feel;
  m37?: boolean;
}

function evaluate(log: CompletedExerciseLog, fallbackTarget: string): Eval | null {
  if (log.method === 'm37') return evaluateM37(log);
  const tp = parseReps(log.target ?? fallbackTarget);
  if (tp.kind !== 'reps' || !tp.value) return null;
  const kg = Math.max(0, ...log.sets.map((s) => Number(s.weightKg) || 0));
  if (kg <= 0) return null;
  const atKg = log.sets.filter((s) => (Number(s.weightKg) || 0) >= kg - 0.01);
  const planned = Math.max(atKg.length, log.plannedSets ?? atKg.length);
  const reps = atKg.map((s) => {
    const r = parseReps(s.reps);
    return r.kind === 'reps' && r.value ? r.value : 0;
  });
  const hitAll = atKg.length >= planned && reps.every((r) => r >= tp.value!);
  const ratio = reps.reduce((t, r) => t + Math.min(r, tp.value!), 0) / (planned * tp.value);
  return { kg, hitAll, ratio, sets: planned, target: tp.value, feel: log.feel };
}

/** En el 3/7 cada serie tiene su meta (3, 4, 5, 6, 7…). */
function evaluateM37(log: CompletedExerciseLog): Eval | null {
  const kg = Math.max(0, ...log.sets.map((s) => Number(s.weightKg) || 0));
  if (kg <= 0) return null;
  const planned = Math.max(log.sets.length, log.plannedSets ?? log.sets.length);
  const expected = m37Expected(planned);
  const reps = log.sets.map((s) => ((Number(s.weightKg) || 0) >= kg - 0.01 ? parseReps(s.reps).value ?? 0 : 0));
  const hitAll = log.sets.length >= planned && reps.every((r, i) => r >= expected[i]);
  const ratio = reps.reduce((t, r, i) => t + Math.min(r, expected[i]), 0) / expected.reduce((t, r) => t + r, 0);
  return { kg, hitAll, ratio, sets: planned, target: 0, feel: log.feel, m37: true };
}

/** Siguiente peso disponible hacia arriba o hacia abajo. */
export function stepWeight(kg: number, dir: 1 | -1, e: Pick<Exercise, 'equipment' | 'group' | 'compound'>): number {
  const eq: EquipmentType = e.equipment;
  let step: number;
  if (eq === 'kettlebell') step = 4;
  else if (eq === 'mancuernas') step = kg < 10 ? 1 : 2;
  else if ((eq === 'barra' || eq === 'maquinas') && e.compound && (e.group === 'piernas' || e.group === 'gluteos') && kg >= 40) step = 5;
  else step = 2.5;
  let next = roundWeight(kg + dir * step, eq);
  if (dir > 0 && next <= kg) next = kg + step;
  if (dir < 0 && next >= kg) next = kg - step;
  return Math.max(0, Math.round(next * 100) / 100);
}

/** Registros de un ejercicio, del más reciente al más antiguo. */
export function logsFor(exerciseId: string, workouts: CompletedWorkout[]): CompletedExerciseLog[] {
  return [...workouts]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
    .map((w) => w.exercises?.find((x) => x.exerciseId === exerciseId))
    .filter((x): x is CompletedExerciseLog => Boolean(x && x.sets.length));
}

function fmt(n: number) {
  return n.toLocaleString('es-ES', { maximumFractionDigits: 2 });
}

export function suggestNext(e: Exercise, workouts: CompletedWorkout[], target: string): OverloadSuggestion | null {
  const logs = logsFor(e.id, workouts);
  if (!logs.length) return null;
  const last = evaluate(logs[0], target);
  if (!last) return null;
  const prev = logs[1] ? evaluate(logs[1], target) : null;
  const samePrev = prev && Math.abs(prev.kg - last.kg) < 0.01 ? prev : null;
  const goal = last.m37 ? `${Math.round(last.sets / 5)} ${last.sets > 5 ? 'bloques' : 'bloque'} del 3/7` : `${last.sets}×${last.target}`;
  const done = `${goal} con ${fmt(last.kg)} kg`;

  if (last.hitAll && last.feel !== 'duro') {
    if (last.feel === 'facil' || samePrev?.hitAll) {
      const kg = stepWeight(last.kg, 1, e);
      const why = last.feel === 'facil' ? `completaste ${done} y te resultó fácil` : `completaste ${done} dos veces seguidas`;
      return { action: 'subir', weightKg: kg, lastKg: last.kg, reason: `La última vez ${why}.` };
    }
    return {
      action: 'mantener',
      weightKg: last.kg,
      lastKg: last.kg,
      reason: `Completaste ${done}. Si hoy lo vuelves a lograr, la próxima vez subes.`
    };
  }
  if (last.hitAll) {
    return { action: 'mantener', weightKg: last.kg, lastKg: last.kg, reason: `Completaste ${done}, pero te costó. Repite el peso hasta que salga con más soltura.` };
  }
  if (samePrev && !samePrev.hitAll && last.ratio < 0.8 && samePrev.ratio < 0.8) {
    const kg = stepWeight(last.kg, -1, e);
    if (kg > 0)
      return {
        action: 'bajar',
        weightKg: kg,
        lastKg: last.kg,
        reason: `Dos sesiones seguidas sin llegar a ${goal} con ${fmt(last.kg)} kg. Baja un poco y vuelve a construir.`
      };
  }
  return {
    action: 'mantener',
    weightKg: last.kg,
    lastKg: last.kg,
    reason: `Mantén ${fmt(last.kg)} kg hasta completar ${goal}.`
  };
}

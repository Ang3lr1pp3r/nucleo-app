import type { Exercise, PlanItem, PlanSettings, SessionSet } from '../types.js';
import { makeItem } from './generator.js';

/**
 * Método 3/7: bloques de 5 series seguidas de 3, 4, 5, 6 y 7 repeticiones con
 * el mismo peso y 15 s de pausa, y un descanso largo entre bloques.
 */
export const M37 = {
  reps: [3, 4, 5, 6, 7],
  shortRest: 15,
  longRest: 150,
  label: 'Método 3/7'
} as const;

export const M37_REPS_TEXT = '3-7';

/** Series de uno o más bloques del 3/7. La última no lleva descanso propio (usa el del ejercicio). */
export function m37Sets(blocks: number, kg: number, longRest: number = M37.longRest): SessionSet[] {
  const out: SessionSet[] = [];
  for (let b = 0; b < Math.max(1, blocks); b++) {
    M37.reps.forEach((r, i) => {
      const lastOfBlock = i === M37.reps.length - 1;
      out.push({ weightKg: kg, reps: String(r), done: false, restAfter: lastOfBlock ? longRest : M37.shortRest });
    });
  }
  delete out[out.length - 1].restAfter;
  return out;
}

/** Repeticiones esperadas en cada serie del 3/7, para n series. */
export function m37Expected(n: number): number[] {
  return Array.from({ length: n }, (_, i) => M37.reps[i % M37.reps.length]);
}

/** Cambios en el plan al activar o quitar el 3/7 en un ejercicio. */
export function methodPlanPatch(on: boolean, e: Exercise, settings: PlanSettings): Partial<PlanItem> {
  if (on) return { method: 'm37', sets: 2, reps: M37_REPS_TEXT, restSec: M37.longRest };
  const base = makeItem(e, settings);
  return { method: undefined, sets: base.sets, reps: base.reps, restSec: base.restSec };
}

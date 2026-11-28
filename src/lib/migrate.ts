import { readStorage } from '../hooks/useLocalStorage';
import { EquipmentType, Plan, PlanSettings } from '../types';
import { DEFAULT_SETTINGS, generatePlan, planFromTemplate } from './generator';

/**
 * La versión 1 guardaba el plan elegido (`nucleo_active_plan_v1`) y los pesos
 * ajustados por día (`nucleo_sessions_v1`). Al abrir la v2 por primera vez se
 * convierte ese plan para que no se pierdan los pesos.
 */
interface V1SessionExercise {
  exerciseId: string;
  sets: { weightKg: number; reps: string }[];
}

export function initialPlan(): Plan {
  const v1PlanId = readStorage<string>('nucleo_active_plan_v1');
  const v1Sessions = readStorage<Record<string, V1SessionExercise[]>>('nucleo_sessions_v1') ?? {};
  if (!v1PlanId && Object.keys(v1Sessions).length === 0) return generatePlan(initialSettings());
  const custom: Record<string, { sets: number; weightKg: number; reps: string }> = {};
  Object.entries(v1Sessions).forEach(([dayId, list]) => {
    (list || []).forEach((ex) => {
      const last = ex.sets?.[ex.sets.length - 1];
      if (!last) return;
      custom[`${dayId}:${ex.exerciseId}`] = {
        sets: ex.sets.length,
        weightKg: Number(last.weightKg) || 0,
        reps: String(last.reps)
      };
    });
  });
  return planFromTemplate(v1PlanId ?? 'recomp-60-p1', custom);
}

export function initialSettings(): PlanSettings {
  const v1Equip = readStorage<Partial<Record<EquipmentType, boolean>>>('nucleo_equipment_v1');
  if (!v1Equip) return DEFAULT_SETTINGS;
  return { ...DEFAULT_SETTINGS, equipment: { ...DEFAULT_SETTINGS.equipment, ...v1Equip, corporal: true } };
}

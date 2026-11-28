import { EquipmentType, PlanItem } from '../types';

export const WEEKS_IN_CYCLE = 4;

export const WEEK_INFO: { week: number; label: string; hint: string }[] = [
  { week: 1, label: 'Semana 1', hint: 'Carga base' },
  { week: 2, label: 'Semana 2', hint: '+2,5 % de carga' },
  { week: 3, label: 'Semana 3', hint: '+5 % de carga' },
  { week: 4, label: 'Semana 4 · Descarga', hint: 'Una serie menos y 10 % menos de carga' }
];

export function weekFactor(week: number): number {
  if (week >= 4) return 0.9;
  return 1 + 0.025 * (Math.max(1, week) - 1);
}

export function setsForWeek(sets: number, week: number): number {
  return week >= 4 ? Math.max(1, sets - 1) : sets;
}

/** Redondea al incremento que suele existir en el gimnasio. */
export function roundWeight(kg: number, equipment?: EquipmentType): number {
  if (kg <= 0) return 0;
  if (equipment === 'kettlebell') return Math.max(4, Math.round(kg / 2) * 2);
  if (equipment === 'mancuernas') return kg < 10 ? Math.round(kg * 2) / 2 : Math.round(kg);
  return kg < 20 ? Math.round(kg * 2) / 2 : Math.round(kg / 2.5) * 2.5;
}

export function weightForWeek(item: PlanItem, week: number, equipment?: EquipmentType): number {
  return roundWeight(item.weightKg * weekFactor(week), equipment);
}

/** Paso del selector de peso según el equipo. */
export function weightStep(kg: number, equipment?: EquipmentType): number {
  if (equipment === 'kettlebell') return 2;
  if (equipment === 'mancuernas') return kg < 10 ? 0.5 : 1;
  return kg < 20 ? 1 : 2.5;
}

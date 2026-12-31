import type { BodyMeasurement, DeficitProfile, FoodEntry, FoodItem, MealId } from '../types.js';
import { addDays, daysBetween, localISO } from './dates.js';

export const MEALS: { id: MealId; label: string }[] = [
  { id: 'desayuno', label: 'Desayuno' },
  { id: 'almuerzo', label: 'Almuerzo' },
  { id: 'cena', label: 'Cena' },
  { id: 'snacks', label: 'Snacks' }
];

/** Comida que toca según la hora, para proponerla al añadir. */
export function mealForNow(d = new Date()): MealId {
  const h = d.getHours();
  if (h < 11) return 'desayuno';
  if (h < 16) return 'almuerzo';
  if (h < 19) return 'snacks';
  return 'cena';
}

export interface Targets {
  bmr: number;
  tdee: number;
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
}

/** Meta diaria con Mifflin-St Jeor, el objetivo (déficit o superávit) y el ajuste manual. */
export function computeTargets(p: DeficitProfile): Targets {
  const { weightKg: w, heightCm: h, age, sex, activityFactor, deficitTarget } = p;
  const bmr = sex === 'masculino' ? 10 * w + 6.25 * h - 5 * age + 5 : 10 * w + 6.25 * h - 5 * age - 161;
  const tdee = Math.round(bmr * activityFactor);
  const kcal = Math.max(1200, Math.round(tdee - deficitTarget + (p.kcalAdjust ?? 0)));
  const perKg = deficitTarget > 0 ? (deficitTarget <= 300 ? 2.0 : 1.9) : 1.8;
  const protein = Math.round(w * perKg);
  const fat = Math.round((kcal * 0.25) / 9);
  const carbs = Math.max(50, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { bmr: Math.round(bmr), tdee, kcal, protein, fat, carbs };
}

export function goalOf(p: DeficitProfile): 'bajar' | 'mantener' | 'ganar' {
  return p.deficitTarget > 0 ? 'bajar' : p.deficitTarget < 0 ? 'ganar' : 'mantener';
}

/** Valores de una cantidad en gramos de un alimento (que viene por 100 g). */
export function macrosFor(food: FoodItem, grams: number) {
  const k = grams / 100;
  const r = (v: number) => Math.round(v * k * 10) / 10;
  return { kcal: Math.round(food.kcal * k), p: r(food.p), c: r(food.c), f: r(food.f) };
}

export function sumEntries(entries: FoodEntry[]) {
  const t = entries.reduce((a, e) => ({ kcal: a.kcal + e.kcal, p: a.p + e.p, c: a.c + e.c, f: a.f + e.f }), { kcal: 0, p: 0, c: 0, f: 0 });
  return { kcal: Math.round(t.kcal), p: Math.round(t.p), c: Math.round(t.c), f: Math.round(t.f) };
}

/** "1 taza (158 g)", "1,5 × 1 taza (237 g)" o "120 g". */
export function portionText(e: Pick<FoodEntry, 'unit' | 'qty' | 'grams' | 'foodId'>): string {
  if (!e.foodId) return 'Calorías rápidas';
  if (e.unit === 'g') return `${fmt(e.grams)} g`;
  const q = e.qty === 1 ? '' : `${fmt(e.qty)} × `;
  return `${q}${e.unit} (${fmt(e.grams)} g)`;
}

function fmt(n: number) {
  return Number(n).toLocaleString('es-ES', { maximumFractionDigits: 2 });
}

/** Lee números escritos con coma o punto. */
export function parseNum(s: string): number {
  const n = Number(String(s).replace(',', '.').trim());
  return Number.isFinite(n) ? n : 0;
}

/** Vasos de agua recomendados: unos 35 ml por kg, en vasos de 250 ml. */
export function defaultWaterGoal(weightKg: number) {
  return Math.min(16, Math.max(6, Math.round((weightKg * 35) / 250)));
}

export interface WeightAdvice {
  /** Cambio de peso por semana según los registros. */
  ratePerWeek: number;
  days: number;
  /** kcal a sumar (o restar) a la meta; 0 si va bien. */
  delta: number;
  message: string;
}

/**
 * Mira las medidas de peso de las últimas 3 semanas y, si el ritmo no cuadra
 * con el objetivo, sugiere subir o bajar la meta. Hace falta al menos 10 días
 * de datos, y no sugiere nada en las 2 semanas siguientes a un ajuste.
 */
export function weightAdvice(measurements: BodyMeasurement[], p: DeficitProfile, today = localISO()): WeightAdvice | null {
  const from = addDays(today, -21);
  const pts = measurements.filter((m) => m.date >= from && m.date <= today && m.weightKg > 0).sort((a, b) => a.date.localeCompare(b.date));
  if (pts.length < 2) return null;
  const first = pts[0];
  const last = pts[pts.length - 1];
  const days = daysBetween(first.date, last.date);
  if (days < 10) return null;
  const rate = ((last.weightKg - first.weightKg) / days) * 7;
  const recentlyAdjusted = p.adjustedAt ? daysBetween(p.adjustedAt, today) < 14 : false;
  const goal = goalOf(p);
  const r = Math.round(rate * 100) / 100;
  let delta = 0;
  let message: string;
  if (goal === 'bajar') {
    if (rate > -0.1) {
      delta = -150;
      message = 'Tu peso casi no ha bajado. Prueba con 150 kcal menos al día o suma pasos.';
    } else if (rate < -0.01 * last.weightKg) {
      delta = 150;
      message = 'Estás bajando más del 1 % de tu peso por semana. Come 150 kcal más para no perder músculo.';
    } else message = 'Vas a buen ritmo. Mantén la meta.';
  } else if (goal === 'ganar') {
    if (rate < 0.05) {
      delta = 150;
      message = 'Tu peso no sube. Prueba con 150 kcal más al día.';
    } else if (rate > 0.5) {
      delta = -150;
      message = 'Estás subiendo rápido y puede ser grasa. Prueba con 150 kcal menos al día.';
    } else message = 'Vas a buen ritmo. Mantén la meta.';
  } else if (rate > 0.3) {
    delta = -150;
    message = 'Tu peso está subiendo. Prueba con 150 kcal menos al día.';
  } else if (rate < -0.3) {
    delta = 150;
    message = 'Tu peso está bajando. Prueba con 150 kcal más al día.';
  } else message = 'Tu peso se mantiene estable.';
  if (recentlyAdjusted && delta !== 0) {
    delta = 0;
    message = 'Ajustaste la meta hace poco. Espera unas 2 semanas para ver el efecto.';
  }
  return { ratePerWeek: r, days, delta, message };
}

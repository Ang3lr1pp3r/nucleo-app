import type { EquipmentType, Exercise, Goal, MuscleGroup, Restriction, SplitType, Experience } from '../types.js';
import { BASE_EXERCISES } from './exercises.js';
import { BASE_META, EXTRA_EXERCISES } from './exercisesExtra.js';
import { EXTRA_EXERCISES_2 } from './exercisesExtra2.js';
import { EXTRA_EXERCISES_3 } from './exercisesExtra3.js';

export const EXERCISES: Exercise[] = [
  ...BASE_EXERCISES.map((e) => {
    const meta = BASE_META[e.id] ?? { group: 'cuerpo' as MuscleGroup };
    return {
      ...e,
      equipment: meta.equipment ?? e.equipment,
      group: meta.group,
      sub: meta.sub,
      compound: Boolean(meta.compound),
      avoid: meta.avoid ?? []
    };
  }),
  ...[...EXTRA_EXERCISES, ...EXTRA_EXERCISES_2, ...EXTRA_EXERCISES_3].map((e) => ({
    ...e,
    compound: Boolean(e.compound),
    avoid: e.avoid ?? []
  }))
];

export const EXERCISE_BY_ID: Record<string, Exercise> = Object.fromEntries(
  EXERCISES.map((e) => [e.id, e])
);

export function getExercise(id: string): Exercise | undefined {
  return EXERCISE_BY_ID[id];
}

export const GROUP_LABELS: Record<MuscleGroup, string> = {
  pecho: 'Pecho',
  espalda: 'Espalda',
  hombros: 'Hombros',
  brazos: 'Brazos',
  antebrazo: 'Antebrazos',
  piernas: 'Piernas',
  gluteos: 'Glúteos',
  abdomen: 'Abdomen',
  cuerpo: 'Cuerpo completo'
};

/** Grupos que se pueden elegir como zonas de enfoque (sin "cuerpo"). */
export const FOCUS_GROUPS: MuscleGroup[] = [
  'pecho',
  'espalda',
  'hombros',
  'brazos',
  'abdomen',
  'gluteos',
  'piernas'
];

export const EQUIPMENT_LABELS: Record<EquipmentType, string> = {
  mancuernas: 'Mancuernas',
  kettlebell: 'Kettlebells',
  barra: 'Barra y discos',
  maquinas: 'Máquinas y poleas',
  corporal: 'Peso corporal'
};

export const EQUIPMENT_HINTS: Record<EquipmentType, string> = {
  mancuernas: 'Pares de mancuernas y banco',
  kettlebell: 'Una o dos pesas rusas',
  barra: 'Barra olímpica, barra Z y discos',
  maquinas: 'Prensa, poleas, cinta, remo, bicicleta',
  corporal: 'Barra de dominadas, paralelas, esterilla'
};

export const ALL_EQUIPMENT: EquipmentType[] = ['mancuernas', 'kettlebell', 'barra', 'maquinas', 'corporal'];

export const RESTRICTION_LABELS: Record<Restriction, string> = {
  rodilla: 'Rodilla',
  lumbar: 'Zona lumbar',
  hombro: 'Hombro'
};

export interface GoalScheme {
  label: string;
  hint: string;
  sets: number;
  reps: string;
  restSec: number;
  weightFactor: number;
}

export const GOALS: Record<Goal, GoalScheme> = {
  grasa: { label: 'Perder grasa abdominal', hint: 'Circuitos densos y descansos cortos', sets: 3, reps: '12', restSec: 45, weightFactor: 0.85 },
  musculo: { label: 'Ganar músculo', hint: 'Más series y cargas moderadas', sets: 4, reps: '10', restSec: 90, weightFactor: 1 },
  definir: { label: 'Definir (recomposición)', hint: 'Mantener músculo mientras bajas grasa', sets: 3, reps: '10', restSec: 60, weightFactor: 0.95 },
  fuerza: { label: 'Ganar fuerza', hint: 'Pocas repeticiones y más carga', sets: 5, reps: '5', restSec: 150, weightFactor: 1.15 },
  condicion: { label: 'Mejorar condición física', hint: 'Equilibrio entre fuerza y cardio', sets: 3, reps: '12', restSec: 60, weightFactor: 0.85 }
};

export const EXPERIENCE: Record<Experience, { label: string; hint: string; weightFactor: number; setDelta: number }> = {
  principiante: { label: 'Principiante', hint: 'Menos de 1 año entrenando', weightFactor: 0.7, setDelta: -1 },
  intermedio: { label: 'Intermedio', hint: 'De 1 a 2 años', weightFactor: 1, setDelta: 0 },
  avanzado: { label: 'Avanzado', hint: 'Más de 2 años', weightFactor: 1.2, setDelta: 1 }
};

export const SPLITS: Record<SplitType, { label: string; hint: string }> = {
  auto: { label: 'Automática', hint: 'Según los días por semana' },
  full: { label: 'Cuerpo completo', hint: 'Todo el cuerpo en cada sesión' },
  'torso-pierna': { label: 'Torso / Pierna', hint: 'Alterna tren superior e inferior' },
  'empuje-tiron-pierna': { label: 'Empuje / Tirón / Pierna', hint: 'Ideal para 3, 5 o 6 días' }
};

export const DURATIONS = [30, 45, 60, 75, 90];
export const DAYS_OPTIONS = [2, 3, 4, 5, 6];

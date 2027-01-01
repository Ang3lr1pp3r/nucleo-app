export type EquipmentType = 'kettlebell' | 'mancuernas' | 'maquinas' | 'barra' | 'corporal';

export type PlanId = 'base-6' | 'recomp-60-p1' | 'recomp-60-p2';

export type TrainingFocus = 'Metabólico' | 'Fuerza Compuesta' | 'Hipertrofia' | 'Core Profundo';

/** Grupo muscular principal. "cuerpo" = ejercicios metabólicos de cuerpo completo o cardio. */
export type MuscleGroup =
  | 'pecho'
  | 'espalda'
  | 'hombros'
  | 'brazos'
  | 'antebrazo'
  | 'piernas'
  | 'gluteos'
  | 'abdomen'
  | 'cuerpo';

export type Restriction = 'rodilla' | 'lumbar' | 'hombro';

export interface ExerciseBase {
  id: string;
  name: string;
  equipment: EquipmentType;
  focus: TrainingFocus;
  muscles: string;
  calorieIntensity: 'Muy Alta' | 'Alta' | 'Media';
  defaultSets: number;
  defaultReps: string;
  defaultRestSec: number;
  defaultWeightKg: number;
  cues: string[];
  breathingTip: string;
  commonMistake: string;
  alternativeId?: string;
}

export interface ExerciseMeta {
  group: MuscleGroup;
  sub?: 'biceps' | 'triceps';
  compound?: boolean;
  avoid?: Restriction[];
  equipment?: EquipmentType;
}

export interface Exercise extends ExerciseBase {
  group: MuscleGroup;
  sub?: 'biceps' | 'triceps';
  compound: boolean;
  avoid: Restriction[];
}

export interface WarmupDrill {
  id: string;
  name: string;
  durationOrReps: string;
  targetArea: string;
  instruction: string;
}

/** Plantilla original de día (planes predefinidos). */
export interface DayProgram {
  id: string;
  dayNumber: number;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  estimatedKcal: number;
  finisherPresetId: string;
  exerciseIds: string[];
  warmups?: WarmupDrill[];
}

export interface HiitPreset {
  id: string;
  name: string;
  mode: 'hiit' | 'emom';
  workSec: number;
  restSec: number;
  rounds: number;
  description: string;
  equipment: EquipmentType;
}

/* ------------------------------------------------------------------ */
/* Plan v2                                                             */
/* ------------------------------------------------------------------ */

export type Goal = 'grasa' | 'musculo' | 'definir' | 'fuerza' | 'condicion';
export type Experience = 'principiante' | 'intermedio' | 'avanzado';
export type SplitType = 'auto' | 'full' | 'torso-pierna' | 'empuje-tiron-pierna';

export interface PlanSettings {
  goal: Goal;
  experience: Experience;
  restrictions: Restriction[];
  equipment: Record<EquipmentType, boolean>;
  daysPerWeek: number;
  durationMin: number;
  focusZones: MuscleGroup[];
  split: SplitType;
  finisher: boolean;
  warmup: boolean;
}

/** Métodos especiales de series. "m37": método 3/7 (bloques de 3-4-5-6-7 reps con 15 s de pausa). */
export type TrainingMethod = 'm37';

export interface PlanItem {
  uid: string;
  exerciseId: string;
  /** Con un método, son los bloques (en el 3/7, cada bloque son 5 series). */
  sets: number;
  method?: TrainingMethod;
  reps: string;
  restSec: number;
  /** Peso de la semana 1. La progresión semanal se aplica encima. */
  weightKg: number;
}

export interface PlanDay {
  id: string;
  /** Tipo de día (torso, pierna, brazos…). Los planes predefinidos no lo traen. */
  type?: string;
  /** Cómo era el día antes de cambiarle el tipo, para poder restaurarlo. */
  previous?: Omit<PlanDay, 'previous'>;
  title: string;
  subtitle?: string;
  items: PlanItem[];
  finisherPresetId?: string;
  warmupKey: WarmupKey;
}

export type WarmupKey = 'inferior-kb' | 'torso' | 'metabolico' | 'inferior-barra';

export interface Plan {
  id: string;
  name: string;
  source: 'generado' | 'plantilla';
  templateId?: string;
  days: PlanDay[];
  createdAt: string;
}

/* ------------------------------------------------------------------ */
/* Sesión activa                                                       */
/* ------------------------------------------------------------------ */

export interface SessionSet {
  weightKg: number;
  reps: string;
  done: boolean;
  /** Descanso tras esta serie, si no es el del ejercicio. */
  restAfter?: number;
}

/** Cómo se sintió un ejercicio al terminarlo. */
export type Feel = 'facil' | 'justo' | 'duro';

export interface SessionItem {
  uid: string;
  exerciseId: string;
  targetReps: string;
  restSec: number;
  sets: SessionSet[];
  feel?: Feel;
  method?: TrainingMethod;
}

export interface ActiveSession {
  planId: string;
  dayId: string;
  dayTitle: string;
  week: number;
  startedAt: number;
  items: SessionItem[];
  warmupDone: Record<string, boolean>;
  rest: { endsAt: number; total: number; label: string } | null;
}

/* ------------------------------------------------------------------ */
/* Historial y medidas (compatibles con la versión 1)                  */
/* ------------------------------------------------------------------ */

export interface BodyMeasurement {
  id: string;
  date: string;
  waistCm: number;
  weightKg: number;
  steps: number;
}

export interface CompletedSetLog {
  weightKg: number;
  reps: string;
}

export interface CompletedExerciseLog {
  exerciseId: string;
  exerciseName: string;
  equipment: EquipmentType;
  sets: CompletedSetLog[];
  /** Meta de repeticiones de ese día y series planificadas (desde la versión con sobrecarga). */
  target?: string;
  plannedSets?: number;
  feel?: Feel;
  method?: TrainingMethod;
}

export interface CompletedWorkout {
  id: string;
  date: string;
  dayTitle: string;
  exercisesCount: number;
  setsCompleted: number;
  totalVolumeKg: number;
  estimatedKcal: number;
  durationMinutes: number;
  exercises?: CompletedExerciseLog[];
}

export interface DeficitProfile {
  weightKg: number;
  heightCm: number;
  age: number;
  sex: 'masculino' | 'femenino';
  activityFactor: number;
  /** Positivo: déficit (bajar grasa). 0: mantener. Negativo: superávit (ganar músculo). */
  deficitTarget: number;
  /** Ajuste manual según cómo va el peso, en kcal. */
  kcalAdjust?: number;
  /** Fecha del último ajuste, para no sugerir otro enseguida. */
  adjustedAt?: string;
}

/* ------------------------------------------------------------------ */
/* Comida                                                              */
/* ------------------------------------------------------------------ */

export type FoodCategory =
  | 'proteinas'
  | 'lacteos'
  | 'cereales'
  | 'legumbres'
  | 'verduras'
  | 'frutas'
  | 'grasas'
  | 'bebidas'
  | 'dulces'
  | 'platos'
  | 'suplementos'
  | 'propios';

export interface FoodPortion {
  label: string;
  g: number;
}

/** Alimento con sus valores por 100 g. */
export interface FoodItem {
  id: string;
  name: string;
  cat: FoodCategory;
  kcal: number;
  p: number;
  c: number;
  f: number;
  portions: FoodPortion[];
}

export type MealId = 'desayuno' | 'almuerzo' | 'cena' | 'snacks';

/** Lo que se comió. Guarda los valores calculados para que el historial no cambie si se edita el alimento. */
export interface FoodEntry {
  id: string;
  date: string;
  meal: MealId;
  /** Sin alimento: entrada de calorías rápidas. */
  foodId?: string;
  name: string;
  /** Porción elegida ("g" si son gramos) y cuántas. */
  unit: string;
  qty: number;
  grams: number;
  kcal: number;
  p: number;
  c: number;
  f: number;
}

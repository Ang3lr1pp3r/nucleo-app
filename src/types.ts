export type EquipmentType = 'kettlebell' | 'mancuernas' | 'maquinas' | 'barra';

export type TrainingFocus = 'Metabólico' | 'Fuerza Compuesta' | 'Hipertrofia' | 'Core Profundo';

export type PlanId = 'base-6' | 'recomp-60-p1' | 'recomp-60-p2';

export interface Exercise {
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

export interface WorkoutSetLog {
  id: string;
  weightKg: number;
  reps: string;
  completed: boolean;
}

export interface SessionExercise {
  instanceId: string;
  exerciseId: string;
  sets: WorkoutSetLog[];
}

export interface WarmupDrill {
  id: string;
  name: string;
  durationOrReps: string;
  targetArea: string;
  instruction: string;
}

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
  deficitTarget: number;
}

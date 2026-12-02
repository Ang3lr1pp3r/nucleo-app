import type { EquipmentType, Experience, Goal, MuscleGroup, PlanSettings, Restriction, SplitType } from '../types.js';

export interface CoachTurn {
  role: 'user' | 'model';
  text: string;
}

export interface CoachContext {
  settings: PlanSettings;
  week: number;
  planName: string;
  days: {
    index: number;
    title: string;
    items: { exerciseId: string; sets: number; reps: string; restSec: number; weightKg: number }[];
  }[];
  selectedDayIndex: number;
  recentWorkouts: {
    date: string;
    dayTitle: string;
    durationMinutes: number;
    setsCompleted: number;
    exercises: { exerciseId: string; sets: string }[];
  }[];
  measurements: { date: string; weightKg: number; waistCm: number }[];
}

export interface CoachRequest {
  message: string;
  history: CoachTurn[];
  context: CoachContext;
}

export interface CoachSettingsChanges {
  goal?: Goal;
  experience?: Experience;
  daysPerWeek?: number;
  durationMin?: number;
  focusZones?: MuscleGroup[];
  restrictions?: Restriction[];
  split?: SplitType;
  finisher?: boolean;
  warmup?: boolean;
  equipment?: Partial<Record<EquipmentType, boolean>>;
}

export interface CoachEdit {
  type: 'swap' | 'adjust' | 'add' | 'remove';
  dayIndex: number;
  exerciseId: string;
  newExerciseId?: string;
  sets?: number;
  reps?: string;
  restSec?: number;
  weightKg?: number;
  reason?: string;
}

export interface CoachResponse {
  reply: string;
  settingsChanges?: CoachSettingsChanges;
  regenerate?: boolean;
  edits?: CoachEdit[];
}

export interface CoachStatus {
  available: boolean;
  model?: string;
}

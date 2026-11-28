import { EXERCISES, EXERCISE_BY_ID, GOALS, EXPERIENCE, GROUP_LABELS } from '../data/catalog';
import { HIIT_PRESETS, PLAN_CATALOG } from '../data/programs';
import { getWarmupKeyForProgram } from '../data/warmups';
import {
  EquipmentType,
  Exercise,
  MuscleGroup,
  Plan,
  PlanDay,
  PlanItem,
  PlanSettings,
  SplitType,
  WarmupKey
} from '../types';
import { parseReps, withRepsNumber } from './reps';
import { roundWeight } from './progression';

export const DEFAULT_SETTINGS: PlanSettings = {
  goal: 'grasa',
  experience: 'intermedio',
  restrictions: [],
  equipment: { mancuernas: true, kettlebell: true, barra: true, maquinas: true, corporal: true },
  daysPerWeek: 4,
  durationMin: 60,
  focusZones: ['abdomen'],
  split: 'auto',
  finisher: true,
  warmup: true
};

export const EXERCISES_PER_DURATION: Record<number, number> = { 30: 4, 45: 5, 60: 6, 75: 7, 90: 8 };

let uidCounter = 0;
export function newUid(prefix = 'it'): string {
  uidCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${uidCounter}-${Math.random().toString(36).slice(2, 6)}`;
}

export function resolveSplit(s: PlanSettings): Exclude<SplitType, 'auto'> {
  if (s.split !== 'auto') return s.split;
  if (s.daysPerWeek <= 3) return 'full';
  if (s.daysPerWeek === 4) return 'torso-pierna';
  return 'empuje-tiron-pierna';
}

interface DayTemplate {
  title: string;
  groups: MuscleGroup[];
  sub?: 'biceps' | 'triceps';
  kind: 'inferior' | 'torso' | 'full';
}

const TEMPLATES: Record<Exclude<SplitType, 'auto'>, DayTemplate[]> = {
  full: [
    { title: 'Cuerpo completo A', groups: ['piernas', 'pecho', 'espalda', 'hombros', 'abdomen'], kind: 'full' },
    { title: 'Cuerpo completo B', groups: ['gluteos', 'espalda', 'pecho', 'brazos', 'abdomen'], kind: 'full' },
    { title: 'Cuerpo completo C', groups: ['piernas', 'hombros', 'espalda', 'brazos', 'abdomen'], kind: 'full' }
  ],
  'torso-pierna': [
    { title: 'Torso A', groups: ['pecho', 'espalda', 'hombros', 'brazos'], kind: 'torso' },
    { title: 'Pierna y core A', groups: ['piernas', 'gluteos', 'abdomen'], kind: 'inferior' },
    { title: 'Torso B', groups: ['espalda', 'pecho', 'hombros', 'brazos'], kind: 'torso' },
    { title: 'Pierna y core B', groups: ['gluteos', 'piernas', 'abdomen'], kind: 'inferior' }
  ],
  'empuje-tiron-pierna': [
    { title: 'Empuje', groups: ['pecho', 'hombros', 'brazos'], sub: 'triceps', kind: 'torso' },
    { title: 'Tirón y core', groups: ['espalda', 'brazos', 'abdomen'], sub: 'biceps', kind: 'torso' },
    { title: 'Pierna y glúteo', groups: ['piernas', 'gluteos', 'abdomen'], kind: 'inferior' }
  ]
};

export function isAvailable(e: Exercise, s: PlanSettings): boolean {
  if (!s.equipment[e.equipment]) return false;
  return !e.avoid.some((r) => s.restrictions.includes(r));
}

export function availableFor(group: MuscleGroup, s: PlanSettings, sub?: 'biceps' | 'triceps'): Exercise[] {
  return EXERCISES.filter(
    (e) => e.group === group && isAvailable(e, s) && (group !== 'brazos' || !sub || e.sub === sub)
  );
}

/** Series, repeticiones, descanso y peso de un ejercicio según objetivo y experiencia. */
export function prescribe(e: Exercise, s: PlanSettings): Omit<PlanItem, 'uid' | 'exerciseId'> {
  const G = GOALS[s.goal];
  const X = EXPERIENCE[s.experience];
  const def = parseReps(e.defaultReps);
  let sets = Math.max(2, G.sets + X.setDelta);
  let reps = e.defaultReps;
  let restSec = G.restSec;
  let factor = G.weightFactor * X.weightFactor;

  if (def.kind === 'reps' && def.value && def.value >= 6 && !/pasos/.test(e.defaultReps)) {
    let target = parseInt(G.reps, 10);
    if (s.goal === 'fuerza' && !e.compound) target = 10;
    reps = withRepsNumber(e.defaultReps, def.total ? Math.max(def.value, target) : target);
  }

  if (s.goal === 'fuerza' && !e.compound) {
    sets = 3;
    restSec = 90;
    factor = X.weightFactor;
  }
  if (e.group === 'abdomen') {
    sets = Math.min(sets, 3);
    restSec = Math.min(restSec, 60);
    factor = X.weightFactor;
  }
  if (e.group === 'cuerpo') {
    sets = e.defaultSets;
    reps = e.defaultReps;
    restSec = Math.min(e.defaultRestSec, 60);
    factor = X.weightFactor;
  }
  if (def.kind !== 'reps') {
    reps = e.defaultReps;
    restSec = e.defaultRestSec;
    if (e.group !== 'cuerpo') sets = Math.min(sets, e.defaultSets);
  }

  return { sets, reps, restSec, weightKg: roundWeight(e.defaultWeightKg * factor, e.equipment) };
}

export function makeItem(e: Exercise, s: PlanSettings): PlanItem {
  return { uid: newUid(), exerciseId: e.id, ...prescribe(e, s) };
}

function pickFinisher(s: PlanSettings, dayIdx: number): string | undefined {
  if (!s.finisher) return undefined;
  const pool = HIIT_PRESETS.filter((p) => s.equipment[p.equipment]);
  const list = pool.length ? pool : HIIT_PRESETS.filter((p) => p.equipment === 'corporal');
  return list[dayIdx % list.length]?.id;
}

function warmupFor(kind: DayTemplate['kind'], items: PlanItem[]): WarmupKey {
  if (kind === 'torso') return 'torso';
  if (kind === 'full') return 'metabolico';
  const usesBar = items.some((i) => EXERCISE_BY_ID[i.exerciseId]?.equipment === 'barra');
  return usesBar ? 'inferior-barra' : 'inferior-kb';
}

/** Genera un plan semanal a partir de los ajustes. */
export function generatePlan(s: PlanSettings): Plan {
  const split = resolveSplit(s);
  const T = TEMPLATES[split];
  const n = EXERCISES_PER_DURATION[s.durationMin] ?? 6;
  const metabolicGoal = s.goal === 'grasa' || s.goal === 'condicion';

  const days: PlanDay[] = Array.from({ length: s.daysPerWeek }, (_, di) => {
    const t = T[di % T.length];
    const variant = Math.floor(di / T.length);
    const groups = metabolicGoal && t.kind !== 'torso' ? (['cuerpo', ...t.groups] as MuscleGroup[]) : t.groups;
    const emph = groups.filter((g) => s.focusZones.includes(g));
    const queue = [...emph, ...groups.filter((g) => !emph.includes(g)), ...emph];

    const pools = new Map<MuscleGroup, Exercise[]>();
    groups.forEach((g) => {
      // En abdomen van primero los ejercicios específicos (crunch, pallof, dead bug)
      // y después los acarreos o la levantada turca.
      const list = availableFor(g, s, t.sub).sort((a, b) =>
        g === 'abdomen' ? Number(a.compound) - Number(b.compound) : Number(b.compound) - Number(a.compound)
      );
      const k = list.length ? (variant + di) % list.length : 0;
      // Rota dentro de cada pool para que días repetidos (A/B) no sean idénticos,
      // pero conserva primero los multiarticulares.
      const compounds = list.filter((e) => e.compound);
      const iso = list.filter((e) => !e.compound);
      const rot = <X,>(a: X[], by: number) => (a.length ? [...a.slice(by % a.length), ...a.slice(0, by % a.length)] : a);
      pools.set(g, g === 'abdomen' ? [...rot(iso, k), ...rot(compounds, k)] : [...rot(compounds, k), ...rot(iso, k)]);
    });

    const picked: Exercise[] = [];
    let guard = 0;
    while (picked.length < n && guard < 80) {
      const g = queue[guard % queue.length];
      guard += 1;
      const e = pools.get(g)?.find((x) => !picked.includes(x));
      if (e) picked.push(e);
    }

    const order = (e: Exercise) => (e.group === 'abdomen' ? 3 : e.group === 'cuerpo' ? 2 : e.compound ? 0 : 1);
    picked.sort((a, b) => order(a) - order(b));

    const items = picked.map((e) => makeItem(e, s));
    const focusNames = emph.filter((g) => g !== 'cuerpo').map((g) => GROUP_LABELS[g].toLowerCase());
    return {
      id: newUid('day'),
      title: variant > 0 && split !== 'full' ? `${t.title} · ${variant + 1}` : t.title,
      subtitle: focusNames.length ? `Énfasis en ${focusNames.join(', ')}` : undefined,
      items,
      finisherPresetId: pickFinisher(s, di),
      warmupKey: warmupFor(t.kind, items)
    };
  });

  return {
    id: newUid('plan'),
    name: 'Plan personalizado',
    source: 'generado',
    days,
    createdAt: new Date().toISOString()
  };
}

/** Convierte uno de los planes predefinidos (Reto 60 días, etc.) al formato v2. */
export function planFromTemplate(templateId: string, weightsByExercise?: Record<string, { sets: number; weightKg: number; reps: string }>): Plan {
  const tpl = PLAN_CATALOG.find((p) => p.id === templateId) ?? PLAN_CATALOG[0];
  return {
    id: newUid('plan'),
    name: tpl.name,
    source: 'plantilla',
    templateId: tpl.id,
    createdAt: new Date().toISOString(),
    days: tpl.programs.map((prog) => ({
      id: prog.id,
      title: prog.title,
      subtitle: prog.subtitle,
      finisherPresetId: prog.finisherPresetId,
      warmupKey: getWarmupKeyForProgram(prog.id),
      items: prog.exerciseIds
        .map((id) => EXERCISE_BY_ID[id])
        .filter((e): e is Exercise => Boolean(e))
        .map((e) => {
          const custom = weightsByExercise?.[`${prog.id}:${e.id}`];
          return {
            uid: newUid(),
            exerciseId: e.id,
            sets: custom?.sets ?? e.defaultSets,
            reps: custom?.reps ?? e.defaultReps,
            restSec: e.defaultRestSec,
            weightKg: custom?.weightKg ?? e.defaultWeightKg
          };
        })
    }))
  };
}

/** Alternativas para cambiar un ejercicio: primero la sugerida, luego el mismo grupo. */
export function alternativesFor(exerciseId: string, s: PlanSettings, exclude: string[] = []): Exercise[] {
  const e = EXERCISE_BY_ID[exerciseId];
  if (!e) return [];
  const same = EXERCISES.filter(
    (x) => x.id !== e.id && x.group === e.group && !exclude.includes(x.id) && isAvailable(x, s) && (e.group !== 'brazos' || !e.sub || x.sub === e.sub)
  );
  const preferred = e.alternativeId ? same.find((x) => x.id === e.alternativeId) : undefined;
  const rest = same.filter((x) => x !== preferred).sort((a, b) => Number(b.compound === e.compound) - Number(a.compound === e.compound));
  return preferred ? [preferred, ...rest] : rest;
}

export function estimateMinutes(day: PlanDay, week: number, withWarmup: boolean): number {
  const sec = day.items.reduce((t, it) => {
    const p = parseReps(it.reps);
    const work = p.kind === 'time' ? (p.value ?? 40) * (p.perSide ? 2 : 1) : p.kind === 'distance' ? 50 : 40;
    const sets = week >= 4 ? Math.max(1, it.sets - 1) : it.sets;
    return t + sets * (work + it.restSec) + 45;
  }, 0);
  const finisher = day.finisherPresetId ? HIIT_PRESETS.find((p) => p.id === day.finisherPresetId) : undefined;
  const fin = finisher ? finisher.rounds * (finisher.workSec + finisher.restSec) : 0;
  return Math.round((sec + fin + (withWarmup ? 360 : 0)) / 60 / 5) * 5;
}

export function groupsOfDay(day: PlanDay): MuscleGroup[] {
  const out: MuscleGroup[] = [];
  day.items.forEach((it) => {
    const g = EXERCISE_BY_ID[it.exerciseId]?.group;
    if (g && g !== 'cuerpo' && !out.includes(g)) out.push(g);
  });
  return out;
}

export function equipmentCount(s: PlanSettings): number {
  return (Object.keys(s.equipment) as EquipmentType[]).filter((k) => s.equipment[k]).length;
}

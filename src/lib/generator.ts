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

type Sub = 'biceps' | 'triceps';
interface Slot {
  g: MuscleGroup;
  sub?: Sub;
}
type DayKind = 'inferior' | 'torso' | 'full';

const slot = (g: MuscleGroup, sub?: Sub): Slot => ({ g, sub });

export type DayTypeId =
  | 'torso'
  | 'pierna'
  | 'full'
  | 'empuje'
  | 'tiron'
  | 'brazos'
  | 'pecho-triceps'
  | 'espalda-biceps'
  | 'hombros-brazos'
  | 'gluteos'
  | 'core'
  | 'cardio';

export interface DayTypeDef {
  label: string;
  hint: string;
  slots: Slot[];
  kind: DayKind;
  /** Con objetivos de grasa o condición física se añade un ejercicio metabólico. */
  metabolic?: boolean;
}

/** Tipos de día que se pueden elegir para un día concreto del plan. */
export const DAY_TYPES: Record<DayTypeId, DayTypeDef> = {
  torso: { label: 'Torso', hint: 'Pecho, espalda, hombros y brazos', slots: [slot('pecho'), slot('espalda'), slot('hombros'), slot('brazos')], kind: 'torso' },
  pierna: { label: 'Pierna y core', hint: 'Piernas, glúteos y abdomen', slots: [slot('piernas'), slot('gluteos'), slot('abdomen')], kind: 'inferior', metabolic: true },
  full: {
    label: 'Cuerpo completo',
    hint: 'Una zona principal tras otra',
    slots: [slot('piernas'), slot('pecho'), slot('espalda'), slot('hombros'), slot('abdomen')],
    kind: 'full',
    metabolic: true
  },
  empuje: { label: 'Empuje', hint: 'Pecho, hombros y tríceps', slots: [slot('pecho'), slot('hombros'), slot('brazos', 'triceps')], kind: 'torso' },
  tiron: { label: 'Tirón', hint: 'Espalda, bíceps y abdomen', slots: [slot('espalda'), slot('brazos', 'biceps'), slot('abdomen')], kind: 'torso' },
  brazos: { label: 'Brazos', hint: 'Bíceps, tríceps y antebrazos', slots: [slot('brazos', 'biceps'), slot('brazos', 'triceps'), slot('antebrazo')], kind: 'torso' },
  'pecho-triceps': { label: 'Pecho y tríceps', hint: 'Dos de pecho por cada uno de tríceps', slots: [slot('pecho'), slot('brazos', 'triceps'), slot('pecho')], kind: 'torso' },
  'espalda-biceps': { label: 'Espalda y bíceps', hint: 'Dos de espalda por cada uno de bíceps', slots: [slot('espalda'), slot('brazos', 'biceps'), slot('espalda')], kind: 'torso' },
  'hombros-brazos': {
    label: 'Hombros y brazos',
    hint: 'Hombros, bíceps y tríceps',
    slots: [slot('hombros'), slot('brazos', 'biceps'), slot('brazos', 'triceps'), slot('hombros')],
    kind: 'torso'
  },
  gluteos: { label: 'Glúteos y femoral', hint: 'Glúteos, cadena posterior y abdomen', slots: [slot('gluteos'), slot('piernas'), slot('gluteos'), slot('abdomen')], kind: 'inferior', metabolic: true },
  core: { label: 'Abdomen y core', hint: 'Abdomen con un bloque metabólico', slots: [slot('abdomen'), slot('cuerpo'), slot('abdomen')], kind: 'full' },
  cardio: { label: 'Cardio metabólico', hint: 'Intervalos y circuitos, con algo de abdomen', slots: [slot('cuerpo'), slot('cuerpo'), slot('abdomen')], kind: 'full' }
};

export const DAY_TYPE_ORDER: DayTypeId[] = [
  'torso',
  'pierna',
  'full',
  'empuje',
  'tiron',
  'brazos',
  'pecho-triceps',
  'espalda-biceps',
  'hombros-brazos',
  'gluteos',
  'core',
  'cardio'
];

interface DayTemplate {
  title: string;
  type: DayTypeId;
  slots: Slot[];
}

const fromType = (type: DayTypeId, title: string, groups?: MuscleGroup[]): DayTemplate => ({
  title,
  type,
  slots: groups ? groups.map((g) => slot(g)) : DAY_TYPES[type].slots
});

const TEMPLATES: Record<Exclude<SplitType, 'auto'>, DayTemplate[]> = {
  full: [
    fromType('full', 'Cuerpo completo A', ['piernas', 'pecho', 'espalda', 'hombros', 'abdomen']),
    fromType('full', 'Cuerpo completo B', ['gluteos', 'espalda', 'pecho', 'brazos', 'abdomen']),
    fromType('full', 'Cuerpo completo C', ['piernas', 'hombros', 'espalda', 'brazos', 'abdomen'])
  ],
  'torso-pierna': [
    fromType('torso', 'Torso A', ['pecho', 'espalda', 'hombros', 'brazos']),
    fromType('pierna', 'Pierna y core A', ['piernas', 'gluteos', 'abdomen']),
    fromType('torso', 'Torso B', ['espalda', 'pecho', 'hombros', 'brazos']),
    fromType('pierna', 'Pierna y core B', ['gluteos', 'piernas', 'abdomen'])
  ],
  'empuje-tiron-pierna': [
    fromType('empuje', 'Empuje'),
    { title: 'Tirón y core', type: 'tiron', slots: DAY_TYPES.tiron.slots },
    fromType('pierna', 'Pierna y glúteo', ['piernas', 'gluteos', 'abdomen'])
  ]
};

export function isAvailable(e: Exercise, s: PlanSettings): boolean {
  if (!s.equipment[e.equipment]) return false;
  return !e.avoid.some((r) => s.restrictions.includes(r));
}

export function availableFor(group: MuscleGroup, s: PlanSettings, sub?: Sub): Exercise[] {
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

function warmupFor(kind: DayKind, items: PlanItem[]): WarmupKey {
  if (kind === 'torso') return 'torso';
  if (kind === 'full') return 'metabolico';
  const usesBar = items.some((i) => EXERCISE_BY_ID[i.exerciseId]?.equipment === 'barra');
  return usesBar ? 'inferior-barra' : 'inferior-kb';
}

/**
 * Elige los ejercicios de un día. Cada "slot" es una zona (y para brazos,
 * bíceps o tríceps); las zonas de enfoque se repiten para recibir más
 * ejercicios. `seed` rota las opciones para que días parecidos no sean iguales.
 */
function pickForDay(slots: Slot[], kind: DayKind, metabolic: boolean, s: PlanSettings, seed: number): { items: PlanItem[]; emph: MuscleGroup[] } {
  const n = EXERCISES_PER_DURATION[s.durationMin] ?? 6;
  const metabolicGoal = (s.goal === 'grasa' || s.goal === 'condicion') && metabolic && !slots.some((x) => x.g === 'cuerpo');
  const all = metabolicGoal ? [slot('cuerpo'), ...slots] : slots;
  const key = (x: Slot) => `${x.g}:${x.sub ?? ''}`;
  const emph = all.filter((x) => s.focusZones.includes(x.g));
  const queue = [...emph, ...all.filter((x) => !emph.includes(x)), ...emph];

  const pools = new Map<string, Exercise[]>();
  all.forEach((x) => {
    if (pools.has(key(x))) return;
    // En abdomen van primero los ejercicios específicos (crunch, pallof, dead bug)
    // y después los acarreos o la levantada turca.
    const list = availableFor(x.g, s, x.sub).sort((a, b) =>
      x.g === 'abdomen' ? Number(a.compound) - Number(b.compound) : Number(b.compound) - Number(a.compound)
    );
    const k = list.length ? seed % list.length : 0;
    const compounds = list.filter((e) => e.compound);
    const iso = list.filter((e) => !e.compound);
    const rot = <X,>(a: X[], by: number) => (a.length ? [...a.slice(by % a.length), ...a.slice(0, by % a.length)] : a);
    pools.set(key(x), x.g === 'abdomen' ? [...rot(iso, k), ...rot(compounds, k)] : [...rot(compounds, k), ...rot(iso, k)]);
  });

  const picked: Exercise[] = [];
  let guard = 0;
  while (picked.length < n && guard < 80) {
    const x = queue[guard % queue.length];
    guard += 1;
    const e = pools.get(key(x))?.find((ex) => !picked.includes(ex));
    if (e) picked.push(e);
  }
  const order = (e: Exercise) => (e.group === 'abdomen' ? 3 : e.group === 'cuerpo' ? (kind === 'full' && slots.every((x) => x.g === 'cuerpo' || x.g === 'abdomen') ? 0 : 2) : e.compound ? 0 : 1);
  picked.sort((a, b) => order(a) - order(b));
  return { items: picked.map((e) => makeItem(e, s)), emph: emph.map((x) => x.g) };
}

function subtitleFor(emph: MuscleGroup[]): string | undefined {
  const names = [...new Set(emph.filter((g) => g !== 'cuerpo'))].map((g) => GROUP_LABELS[g].toLowerCase());
  return names.length ? `Énfasis en ${names.join(', ')}` : undefined;
}

/** Arma un día nuevo de un tipo concreto con los ajustes actuales. */
export function buildDayOfType(type: DayTypeId, s: PlanSettings, dayIndex: number, seed = dayIndex): PlanDay {
  const def = DAY_TYPES[type];
  const { items, emph } = pickForDay(def.slots, def.kind, Boolean(def.metabolic), s, seed);
  return {
    id: newUid('day'),
    type,
    title: def.label,
    subtitle: subtitleFor(emph),
    items,
    finisherPresetId: pickFinisher(s, dayIndex),
    warmupKey: warmupFor(def.kind, items)
  };
}

/** Genera un plan semanal a partir de los ajustes. */
export function generatePlan(s: PlanSettings): Plan {
  const split = resolveSplit(s);
  const T = TEMPLATES[split];

  const days: PlanDay[] = Array.from({ length: s.daysPerWeek }, (_, di) => {
    const t = T[di % T.length];
    const variant = Math.floor(di / T.length);
    const def = DAY_TYPES[t.type];
    const { items, emph } = pickForDay(t.slots, def.kind, Boolean(def.metabolic), s, variant + di);
    return {
      id: newUid('day'),
      type: t.type,
      title: variant > 0 && split !== 'full' ? `${t.title} · ${variant + 1}` : t.title,
      subtitle: subtitleFor(emph),
      items,
      finisherPresetId: pickFinisher(s, di),
      warmupKey: warmupFor(def.kind, items)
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
    // 3/7: cada bloque son 5 series cortas con 15 s de pausa, y luego el descanso largo.
    if (it.method === 'm37') return t + sets * (5 * 15 + 4 * 15 + it.restSec) + 45;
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

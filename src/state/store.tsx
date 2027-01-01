import { createContext, ReactNode, useCallback, useContext, useRef, useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { EXERCISE_BY_ID } from '../data/catalog';
import {
  ActiveSession,
  BodyMeasurement,
  CompletedExerciseLog,
  CompletedWorkout,
  DeficitProfile,
  Plan,
  PlanDay,
  PlanItem,
  PlanSettings
} from '../types';
import { buildDayOfType, DayTypeId, generatePlan, makeItem, newUid, planFromTemplate } from '../lib/generator';
import { initialPlan, initialSettings } from '../lib/migrate';
import { setsForWeek, weightForWeek } from '../lib/progression';
import { repsForVolume } from '../lib/reps';
import { localISO } from '../lib/dates';
import { suggestNext } from '../lib/overload';
import { m37Sets } from '../lib/methods';
import { AlertVolume, SoundStyle } from '../utils/sound';
import { AccentId, DEFAULT_ACCENT, isAccentId } from '../data/palettes';
import { useNutritionState } from './nutrition';

export type ThemePref = 'system' | 'light' | 'dark';

const DEFAULT_DEFICIT: DeficitProfile = {
  weightKg: 82,
  heightCm: 175,
  age: 30,
  sex: 'masculino',
  activityFactor: 1.55,
  deficitTarget: 450
};

export interface WorkoutSummary {
  workout: CompletedWorkout;
  records: string[];
  /** Ejercicios en los que toca subir de peso la próxima vez. */
  nextUps: { name: string; fromKg: number; toKg: number }[];
}

function useStoreValue() {
  const [settings, setSettings] = useLocalStorage<PlanSettings>('nucleo_settings_v2', initialSettings);
  const [plan, setPlan] = useLocalStorage<Plan>('nucleo_plan_v2', initialPlan);
  const [week, setWeek] = useLocalStorage<number>('nucleo_week_v2', 1);
  const [selectedDayId, setSelectedDayId] = useLocalStorage<string>('nucleo_selected_day_v2', '');
  const [session, setSession] = useLocalStorage<ActiveSession | null>('nucleo_session_v2', null);
  const [workouts, setWorkouts] = useLocalStorage<CompletedWorkout[]>('nucleo_workouts_v1', []);
  const [measurements, setMeasurements] = useLocalStorage<BodyMeasurement[]>('nucleo_measurements_v1', []);
  const [deficit, setDeficit] = useLocalStorage<DeficitProfile>('nucleo_deficit_v1', DEFAULT_DEFICIT);
  const [muted, setMuted] = useLocalStorage<boolean>('nucleo_muted_v1', false);
  const [soundStyle, setSoundStyle] = useLocalStorage<SoundStyle>('nucleo_sound_style_v1', 'digital');
  const [vibrate, setVibrate] = useLocalStorage<boolean>('nucleo_vibrate_v2', true);
  const [alertVolume, setAlertVolumePref] = useLocalStorage<AlertVolume>('nucleo_alert_volume_v2', 'alto');
  const [restFullscreen, setRestFullscreen] = useLocalStorage<boolean>('nucleo_rest_fullscreen_v2', true);
  const [bubbleAuto, setBubbleAuto] = useLocalStorage<boolean>('nucleo_bubble_auto_v2', true);
  const [theme, setTheme] = useLocalStorage<ThemePref>('nucleo_theme_v2', 'dark');
  const [accent, setAccent] = useLocalStorage<AccentId>('nucleo_accent_v2', DEFAULT_ACCENT);
  const [challengeDays, setChallengeDays] = useLocalStorage<number[]>('nucleo_challenge60_days_v1', []);
  const nutrition = useNutritionState();
  const [settingsDirty, setSettingsDirty] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ id: number; text: string } | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const toast = useCallback((text: string) => {
    window.clearTimeout(toastTimer.current);
    setToastMsg({ id: Date.now(), text });
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2600);
  }, []);

  const selectedDay = plan.days.find((d) => d.id === selectedDayId) ?? plan.days[0];

  /* ---------------------------- ajustes y plan ---------------------------- */

  const updateSettings = useCallback(
    (patch: Partial<PlanSettings>) => {
      setSettings((prev) => ({ ...prev, ...patch }));
      setSettingsDirty(true);
    },
    [setSettings]
  );

  const regenerate = useCallback(
    (from?: PlanSettings) => {
      const next = generatePlan(from ?? settings);
      setPlan(next);
      setSelectedDayId(next.days[0]?.id ?? '');
      setSettingsDirty(false);
      return next;
    },
    [settings, setPlan, setSelectedDayId]
  );

  const applyTemplate = useCallback(
    (templateId: string) => {
      const next = planFromTemplate(templateId);
      setPlan(next);
      setSelectedDayId(next.days[0]?.id ?? '');
      setSettingsDirty(false);
    },
    [setPlan, setSelectedDayId]
  );

  const mutateDay = useCallback(
    (dayId: string, fn: (items: PlanItem[]) => PlanItem[]) => {
      setPlan((prev) => ({
        ...prev,
        days: prev.days.map((d) => (d.id === dayId ? { ...d, items: fn(d.items) } : d))
      }));
    },
    [setPlan]
  );

  const updateItem = useCallback(
    (dayId: string, uid: string, patch: Partial<PlanItem>) =>
      mutateDay(dayId, (items) => items.map((it) => (it.uid === uid ? { ...it, ...patch } : it))),
    [mutateDay]
  );

  const removeItem = useCallback(
    (dayId: string, uid: string) => mutateDay(dayId, (items) => items.filter((it) => it.uid !== uid)),
    [mutateDay]
  );

  const moveItem = useCallback(
    (dayId: string, uid: string, delta: number) =>
      mutateDay(dayId, (items) => {
        const i = items.findIndex((it) => it.uid === uid);
        const j = i + delta;
        if (i < 0 || j < 0 || j >= items.length) return items;
        const next = [...items];
        [next[i], next[j]] = [next[j], next[i]];
        return next;
      }),
    [mutateDay]
  );

  const addItem = useCallback(
    (dayId: string, exerciseId: string) => {
      const e = EXERCISE_BY_ID[exerciseId];
      if (!e) return;
      mutateDay(dayId, (items) => [...items, makeItem(e, settings)]);
    },
    [mutateDay, settings]
  );

  const swapItem = useCallback(
    (dayId: string, uid: string, exerciseId: string) => {
      const e = EXERCISE_BY_ID[exerciseId];
      if (!e) return;
      mutateDay(dayId, (items) =>
        items.map((it) => (it.uid === uid ? { ...makeItem(e, settings), uid: it.uid, sets: it.sets, restSec: it.restSec } : it))
      );
    },
    [mutateDay, settings]
  );

  /* -------------------------- tipo de cada día -------------------------- */

  /** Quita el historial de un día para guardarlo como "previous" sin anidar. */
  const snapshot = (d: PlanDay): Omit<PlanDay, 'previous'> => {
    const { previous: _drop, ...rest } = d;
    return rest;
  };

  /** Rehace un día con otro tipo (brazos, pierna…). Guarda cómo era para poder restaurarlo. */
  const changeDayType = useCallback(
    (dayId: string, type: DayTypeId, seed?: number) => {
      setPlan((prev) => ({
        ...prev,
        days: prev.days.map((d, i) => {
          if (d.id !== dayId) return d;
          const fresh = buildDayOfType(type, settings, i, seed ?? i + Math.floor(Math.random() * 7));
          return { ...fresh, id: d.id, previous: d.previous ?? snapshot(d) };
        })
      }));
    },
    [setPlan, settings]
  );

  const restoreDay = useCallback(
    (dayId: string) => {
      setPlan((prev) => ({
        ...prev,
        days: prev.days.map((d) => (d.id === dayId && d.previous ? { ...d.previous, id: d.id } : d))
      }));
    },
    [setPlan]
  );

  /**
   * Reorganiza la semana de una vez. Cada fila es un día existente (con "keep"
   * o un tipo nuevo) o un día nuevo; los días que no aparecen se quitan.
   */
  const applyWeekLayout = useCallback(
    (rows: { dayId?: string; type: DayTypeId | 'keep' }[]) => {
      setPlan((prev) => {
        const days: PlanDay[] = [];
        rows.forEach((r, i) => {
          const existing = r.dayId ? prev.days.find((d) => d.id === r.dayId) : undefined;
          if (existing && r.type === 'keep') days.push(existing);
          else if (r.type !== 'keep') {
            const fresh = buildDayOfType(r.type, settings, i, i + Math.floor(Math.random() * 7));
            days.push(existing ? { ...fresh, id: existing.id, previous: existing.previous ?? snapshot(existing) } : fresh);
          }
        });
        return { ...prev, days };
      });
    },
    [setPlan, settings]
  );

  const restoreWeek = useCallback(() => {
    setPlan((prev) => ({ ...prev, days: prev.days.map((d) => (d.previous ? { ...d.previous, id: d.id } : d)) }));
  }, [setPlan]);

  /* ------------------------------- historial ------------------------------ */

  const lastSetsFor = useCallback(
    (exerciseId: string) => {
      for (const w of workouts) {
        const ex = w.exercises?.find((e) => e.exerciseId === exerciseId);
        if (ex && ex.sets.length) return ex.sets;
      }
      return undefined;
    },
    [workouts]
  );

  /* -------------------------------- sesión -------------------------------- */

  const startSession = useCallback(
    (dayId: string) => {
      const day = plan.days.find((d) => d.id === dayId);
      if (!day) return;
      setSession({
        planId: plan.id,
        dayId: day.id,
        dayTitle: day.title,
        week,
        startedAt: Date.now(),
        warmupDone: {},
        rest: null,
        items: day.items.map((it) => {
          const e = EXERCISE_BY_ID[it.exerciseId];
          const kg = weightForWeek(it, week, e?.equipment);
          return {
            uid: it.uid,
            exerciseId: it.exerciseId,
            targetReps: it.reps,
            restSec: it.restSec,
            ...(it.method ? { method: it.method } : {}),
            sets:
              it.method === 'm37'
                ? m37Sets(setsForWeek(it.sets, week), kg, it.restSec)
                : Array.from({ length: setsForWeek(it.sets, week) }, () => ({ weightKg: kg, reps: it.reps, done: false }))
          };
        })
      });
    },
    [plan, week, setSession]
  );

  const patchSession = useCallback(
    (fn: (s: ActiveSession) => ActiveSession) => setSession((prev) => (prev ? fn(prev) : prev)),
    [setSession]
  );

  const startRest = useCallback(
    (seconds: number, label: string) => {
      if (seconds <= 0) return;
      patchSession((s) => ({ ...s, rest: { endsAt: Date.now() + seconds * 1000, total: seconds, label } }));
    },
    [patchSession]
  );

  const adjustRest = useCallback(
    (deltaSec: number) =>
      patchSession((s) => {
        if (!s.rest) return s;
        const endsAt = Math.max(Date.now() + 1000, s.rest.endsAt + deltaSec * 1000);
        const left = (endsAt - Date.now()) / 1000;
        return { ...s, rest: { ...s.rest, endsAt, total: Math.max(s.rest.total, Math.ceil(left)) } };
      }),
    [patchSession]
  );

  const skipRest = useCallback(() => patchSession((s) => ({ ...s, rest: null })), [patchSession]);

  const finishSession = useCallback((): WorkoutSummary | null => {
    if (!session) return null;
    const exercises: CompletedExerciseLog[] = [];
    let volume = 0;
    let setsDone = 0;
    const records: string[] = [];
    session.items.forEach((item) => {
      const done = item.sets.filter((s) => s.done);
      if (!done.length) return;
      const e = EXERCISE_BY_ID[item.exerciseId];
      setsDone += done.length;
      done.forEach((s) => (volume += (Number(s.weightKg) || 0) * repsForVolume(s.reps)));
      const best = Math.max(...done.map((s) => Number(s.weightKg) || 0));
      const prevBest = workouts
        .flatMap((w) => w.exercises ?? [])
        .filter((x) => x.exerciseId === item.exerciseId)
        .reduce((m, x) => Math.max(m, ...x.sets.map((s) => Number(s.weightKg) || 0)), 0);
      if (best > 0 && prevBest > 0 && best > prevBest && e) records.push(e.name);
      exercises.push({
        exerciseId: item.exerciseId,
        exerciseName: e?.name ?? item.exerciseId,
        equipment: e?.equipment ?? 'mancuernas',
        sets: done.map((s) => ({ weightKg: Number(s.weightKg) || 0, reps: String(s.reps) })),
        target: item.targetReps,
        plannedSets: item.sets.length,
        ...(item.feel ? { feel: item.feel } : {}),
        ...(item.method ? { method: item.method } : {})
      });
    });
    const minutes = Math.max(1, Math.round((Date.now() - session.startedAt) / 60000));
    const lastWeight = [...measurements].sort((a, b) => a.date.localeCompare(b.date)).at(-1)?.weightKg ?? deficit.weightKg;
    const workout: CompletedWorkout = {
      id: `wk-${Date.now()}`,
      date: localISO(),
      dayTitle: session.dayTitle,
      exercisesCount: exercises.length,
      setsCompleted: setsDone,
      totalVolumeKg: Math.round(volume),
      estimatedKcal: Math.round(minutes * 5.5 * (lastWeight / 80)),
      durationMinutes: minutes,
      exercises
    };
    if (setsDone > 0) setWorkouts((prev) => [workout, ...prev]);
    setSession(null);
    const history = [workout, ...workouts];
    const nextUps = exercises.flatMap((x) => {
      const e = EXERCISE_BY_ID[x.exerciseId];
      const sug = e ? suggestNext(e, history, x.target ?? '') : null;
      return sug?.action === 'subir' ? [{ name: x.exerciseName, fromKg: sug.lastKg, toKg: sug.weightKg }] : [];
    });
    return setsDone > 0 ? { workout, records, nextUps } : null;
  }, [session, workouts, measurements, deficit.weightKg, setWorkouts, setSession]);

  const discardSession = useCallback(() => setSession(null), [setSession]);

  /* -------------------------------- medidas ------------------------------- */

  const addMeasurement = useCallback(
    (m: Omit<BodyMeasurement, 'id'>) => {
      setMeasurements((prev) => [...prev.filter((x) => x.date !== m.date), { ...m, id: newUid('ms') }]);
      setDeficit((d) => ({ ...d, weightKg: m.weightKg }));
    },
    [setMeasurements, setDeficit]
  );

  return {
    ...nutrition,
    settings,
    setSettings,
    updateSettings,
    settingsDirty,
    plan,
    setPlan,
    regenerate,
    applyTemplate,
    week,
    setWeek,
    selectedDay,
    setSelectedDayId,
    updateItem,
    removeItem,
    moveItem,
    addItem,
    swapItem,
    changeDayType,
    restoreDay,
    applyWeekLayout,
    restoreWeek,
    session,
    patchSession,
    startSession,
    startRest,
    adjustRest,
    skipRest,
    finishSession,
    discardSession,
    workouts,
    setWorkouts,
    lastSetsFor,
    measurements,
    setMeasurements,
    addMeasurement,
    deficit,
    setDeficit,
    muted,
    setMuted,
    soundStyle,
    setSoundStyle,
    vibrate,
    setVibrate,
    alertVolume,
    setAlertVolume: setAlertVolumePref,
    restFullscreen,
    setRestFullscreen,
    bubbleAuto,
    setBubbleAuto,
    theme,
    setTheme,
    accent: isAccentId(accent) ? accent : DEFAULT_ACCENT,
    setAccent,
    challengeDays,
    setChallengeDays,
    toast,
    toastMsg
  };
}

export type Store = ReturnType<typeof useStoreValue>;

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const value = useStoreValue();
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore debe usarse dentro de StoreProvider');
  return ctx;
}

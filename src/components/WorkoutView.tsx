import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Plus,
  RefreshCw,
  Timer,
  Trash2,
  CheckCircle2,
  ArrowRightLeft,
  Flame,
  PlayCircle,
  ExternalLink,
  Volume2,
  VolumeX,
  Calculator,
  ShieldCheck
} from 'lucide-react';
import { EXERCISES } from '../data/exercises';
import { HIIT_PRESETS } from '../data/programs';
import { getWarmupsForProgram } from '../data/warmups';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  CompletedExerciseLog,
  CompletedWorkout,
  DayProgram,
  EquipmentType,
  Exercise,
  SessionExercise
} from '../types';
import { SafeImage } from './SafeImage';
import { playTimerTone, SoundStyle, unlockAudio } from '../utils/sound';
import { getYoutubeTechniqueUrl } from '../utils/youtube';
import { estimateOneRepMax, parseRepsCount, roundHalfKg } from '../utils/oneRm';
import heroStudioImg from '../assets/images/hero_kettlebell_studio_1794516510097.jpg';

interface WorkoutViewProps {
  programs: DayProgram[];
  selectedDayId: string;
  onSelectDay: (dayId: string) => void;
  sessionByDay: Record<string, SessionExercise[]>;
  onUpdateSession: (dayId: string, exercises: SessionExercise[]) => void;
  enabledEquipment: Record<EquipmentType, boolean>;
  onToggleEquipment: (eq: EquipmentType) => void;
  onCompleteWorkout: (workout: CompletedWorkout) => void;
  onOpenFinisherTimer: (presetId: string) => void;
  muted: boolean;
  onToggleMute: () => void;
  soundStyle: SoundStyle;
  activePlanName?: string;
  onOpenPlanTab?: () => void;
}

const EQUIPMENT_LABELS: Record<EquipmentType, string> = {
  kettlebell: 'Kettlebell',
  mancuernas: 'Mancuernas',
  maquinas: 'Máquinas y poleas',
  barra: 'Barra y discos'
};

export function buildDefaultSessionForProgram(program: DayProgram): SessionExercise[] {
  return program.exerciseIds
    .map((exId, idx) => {
      const ex = EXERCISES.find((e) => e.id === exId);
      if (!ex) return null;
      return {
        instanceId: `${program.id}-${ex.id}-${idx}`,
        exerciseId: ex.id,
        sets: Array.from({ length: ex.defaultSets }, (_, sIdx) => ({
          id: `set-${idx}-${sIdx}`,
          weightKg: ex.defaultWeightKg,
          reps: ex.defaultReps,
          completed: false
        }))
      };
    })
    .filter((item): item is SessionExercise => item !== null);
}

export function WorkoutView({
  programs,
  selectedDayId,
  onSelectDay,
  sessionByDay,
  onUpdateSession,
  enabledEquipment,
  onToggleEquipment,
  onCompleteWorkout,
  onOpenFinisherTimer,
  muted,
  onToggleMute,
  soundStyle,
  activePlanName,
  onOpenPlanTab
}: WorkoutViewProps) {
  const currentProgram = useMemo(
    () => programs.find((p) => p.id === selectedDayId) || programs[0],
    [programs, selectedDayId]
  );

  const sessionExercises = useMemo(() => {
    const existing = sessionByDay[currentProgram.id];
    if (existing && existing.length > 0) return existing;
    return buildDefaultSessionForProgram(currentProgram);
  }, [sessionByDay, currentProgram]);

  const [expandedCues, setExpandedCues] = useState<Record<string, boolean>>({});
  const [expandedCalc, setExpandedCalc] = useState<Record<string, boolean>>({});
  const [rmOverrides, setRmOverrides] = useState<
    Record<string, { weight: string; reps: string } | undefined>
  >({});
  const [warmupDoneByDay, setWarmupDoneByDay] = useLocalStorage<
    Record<string, Record<string, boolean>>
  >('nucleo_warmups_done_v1', {});
  const [warmupOpen, setWarmupOpen] = useState(true);
  const [swapTargetInstance, setSwapTargetInstance] = useState<string | null>(null);
  const [addExerciseModalOpen, setAddExerciseModalOpen] = useState(false);
  const [addFocusFilter, setAddFocusFilter] = useState<'all' | Exercise['focus']>('all');
  const [restSeconds, setRestSeconds] = useState<number | null>(null);
  const [restTotalSeconds, setRestTotalSeconds] = useState<number>(60);
  const [restExerciseName, setRestExerciseName] = useState<string>('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [sessionStartMs, setSessionStartMs] = useState<number>(() => Date.now());

  useEffect(() => {
    setSessionStartMs(Date.now());
  }, [currentProgram.id]);

  useEffect(() => {
    if (restSeconds === null) return;
    if (restSeconds <= 0) {
      playTimerTone('start', muted, soundStyle);
      setRestSeconds(null);
      return;
    }
    if (restSeconds <= 3) {
      playTimerTone('countdown', muted, soundStyle);
    }
    const id = window.setInterval(() => {
      setRestSeconds((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => window.clearInterval(id);
  }, [restSeconds, muted, soundStyle]);

  const totalSets = sessionExercises.reduce((acc, ex) => acc + ex.sets.length, 0);
  const completedSets = sessionExercises.reduce(
    (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
    0
  );
  const progressPercent = totalSets > 0 ? Math.round((completedSets / totalSets) * 100) : 0;

  const finisherPreset = HIIT_PRESETS.find((p) => p.id === currentProgram.finisherPresetId) || HIIT_PRESETS[0];

  const dayWarmups = useMemo(() => {
    if (currentProgram.warmups && currentProgram.warmups.length > 0) {
      return currentProgram.warmups;
    }
    return getWarmupsForProgram(currentProgram.id);
  }, [currentProgram]);

  const currentWarmupDoneMap = warmupDoneByDay[currentProgram.id] || {};
  const warmupDoneCount = dayWarmups.filter((w) => currentWarmupDoneMap[w.id]).length;
  const allWarmupsDone = dayWarmups.length > 0 && warmupDoneCount === dayWarmups.length;

  function toggleWarmupDrill(drillId: string) {
    setWarmupDoneByDay((prev) => {
      const dayMap = prev[currentProgram.id] || {};
      return {
        ...prev,
        [currentProgram.id]: {
          ...dayMap,
          [drillId]: !dayMap[drillId]
        }
      };
    });
  }

  function markAllWarmupsDone() {
    const allMap: Record<string, boolean> = {};
    dayWarmups.forEach((w) => {
      allMap[w.id] = true;
    });
    setWarmupDoneByDay((prev) => ({
      ...prev,
      [currentProgram.id]: allMap
    }));
  }

  function toggleSetComplete(instanceId: string, setId: string, exercise: Exercise) {
    let becameCompleted = false;
    const updated = sessionExercises.map((item) => {
      if (item.instanceId !== instanceId) return item;
      return {
        ...item,
        sets: item.sets.map((s) => {
          if (s.id !== setId) return s;
          becameCompleted = !s.completed;
          return { ...s, completed: !s.completed };
        })
      };
    });
    onUpdateSession(currentProgram.id, updated);
    setRmOverrides((prev) => {
      if (!prev[instanceId]) return prev;
      const next = { ...prev };
      delete next[instanceId];
      return next;
    });

    if (becameCompleted) {
      unlockAudio();
      playTimerTone('rest', muted, soundStyle);
      setRestTotalSeconds(exercise.defaultRestSec);
      setRestSeconds(exercise.defaultRestSec);
      setRestExerciseName(exercise.name);
    }
  }

  function updateSetField(
    instanceId: string,
    setId: string,
    field: 'weightKg' | 'reps',
    value: string | number
  ) {
    const updated = sessionExercises.map((item) => {
      if (item.instanceId !== instanceId) return item;
      return {
        ...item,
        sets: item.sets.map((s) => (s.id === setId ? { ...s, [field]: value } : s))
      };
    });
    onUpdateSession(currentProgram.id, updated);
    setRmOverrides((prev) => {
      if (!prev[instanceId]) return prev;
      const next = { ...prev };
      delete next[instanceId];
      return next;
    });
  }

  function addSet(instanceId: string) {
    const updated = sessionExercises.map((item) => {
      if (item.instanceId !== instanceId) return item;
      const last = item.sets[item.sets.length - 1];
      return {
        ...item,
        sets: [
          ...item.sets,
          {
            id: `set-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            weightKg: last ? last.weightKg : 12,
            reps: last ? last.reps : '12',
            completed: false
          }
        ]
      };
    });
    onUpdateSession(currentProgram.id, updated);
  }

  function removeSet(instanceId: string, setId: string) {
    const updated = sessionExercises.map((item) => {
      if (item.instanceId !== instanceId || item.sets.length <= 1) return item;
      return {
        ...item,
        sets: item.sets.filter((s) => s.id !== setId)
      };
    });
    onUpdateSession(currentProgram.id, updated);
  }

  function swapExercise(instanceId: string, newExerciseId: string) {
    const newEx = EXERCISES.find((e) => e.id === newExerciseId);
    if (!newEx) return;
    const updated = sessionExercises.map((item) => {
      if (item.instanceId !== instanceId) return item;
      return {
        instanceId: `${item.instanceId}-swapped-${Date.now()}`,
        exerciseId: newEx.id,
        sets: Array.from({ length: newEx.defaultSets }, (_, idx) => ({
          id: `set-${Date.now()}-${idx}`,
          weightKg: newEx.defaultWeightKg,
          reps: newEx.defaultReps,
          completed: false
        }))
      };
    });
    onUpdateSession(currentProgram.id, updated);
    setSwapTargetInstance(null);
  }

  function appendExerciseToSession(ex: Exercise) {
    const newItem: SessionExercise = {
      instanceId: `${currentProgram.id}-${ex.id}-${Date.now()}`,
      exerciseId: ex.id,
      sets: Array.from({ length: ex.defaultSets }, (_, idx) => ({
        id: `set-${Date.now()}-${idx}`,
        weightKg: ex.defaultWeightKg,
        reps: ex.defaultReps,
        completed: false
      }))
    };
    onUpdateSession(currentProgram.id, [...sessionExercises, newItem]);
    setAddExerciseModalOpen(false);
  }

  function resetCurrentSession() {
    onUpdateSession(currentProgram.id, buildDefaultSessionForProgram(currentProgram));
    setWarmupDoneByDay((prev) => ({ ...prev, [currentProgram.id]: {} }));
    setRestSeconds(null);
    setSavedNotice(null);
  }

  function handleSaveSession() {
    const doneSets = sessionExercises.reduce(
      (acc, item) => acc + item.sets.filter((s) => s.completed).length,
      0
    );
    if (doneSets === 0) return;

    const totalVolume = sessionExercises.reduce((acc, item) => {
      return (
        acc +
        item.sets
          .filter((s) => s.completed)
          .reduce((sAcc, s) => {
            const numericReps = parseInt(s.reps, 10) || 10;
            return sAcc + s.weightKg * numericReps;
          }, 0)
      );
    }, 0);

    const elapsedMin = Math.max(
      12,
      Math.round((Date.now() - sessionStartMs) / 60000) || currentProgram.estimatedMinutes
    );

    const ratio = totalSets > 0 ? doneSets / totalSets : 1;
    const kcal = Math.round(currentProgram.estimatedKcal * Math.max(0.35, ratio));

    const completedExercises: CompletedExerciseLog[] = sessionExercises
      .map((item) => {
        const done = item.sets.filter((s) => s.completed);
        if (done.length === 0) return null;
        const exInfo = EXERCISES.find((e) => e.id === item.exerciseId);
        return {
          exerciseId: item.exerciseId,
          exerciseName: exInfo ? exInfo.name : item.exerciseId,
          equipment: exInfo ? exInfo.equipment : 'mancuernas',
          sets: done.map((s) => ({
            weightKg: s.weightKg,
            reps: s.reps
          }))
        };
      })
      .filter((entry): entry is CompletedExerciseLog => entry !== null);

    onCompleteWorkout({
      id: `wk-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      dayTitle: `Día ${currentProgram.dayNumber}: ${currentProgram.title}`,
      exercisesCount: completedExercises.length || sessionExercises.length,
      setsCompleted: doneSets,
      totalVolumeKg: Math.round(totalVolume),
      estimatedKcal: kcal,
      durationMinutes: elapsedMin,
      exercises: completedExercises
    });

    // Clear checkmarks for next session while keeping user's updated weights
    const cleared = sessionExercises.map((item) => ({
      ...item,
      sets: item.sets.map((s) => ({ ...s, completed: false }))
    }));
    onUpdateSession(currentProgram.id, cleared);
    setWarmupDoneByDay((prev) => ({ ...prev, [currentProgram.id]: {} }));
    setRestSeconds(null);
    setSavedNotice(`Sesión registrada (${doneSets} series · ~${kcal} kcal). Puedes consultarla en Progreso.`);
    window.setTimeout(() => setSavedNotice(null), 6000);
  }

  const swapCandidates = useMemo(() => {
    return EXERCISES.filter((ex) => enabledEquipment[ex.equipment] ?? true);
  }, [enabledEquipment]);

  const addCandidates = useMemo(() => {
    return EXERCISES.filter((ex) => {
      if (!(enabledEquipment[ex.equipment] ?? true)) return false;
      if (addFocusFilter !== 'all' && ex.focus !== addFocusFilter) return false;
      return true;
    });
  }, [enabledEquipment, addFocusFilter]);

  return (
    <div className="space-y-8">
      {/* 2-Column Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-medium text-rose-600 tracking-wide">
                {activePlanName || 'Protocolo de reducción de grasa abdominal'}
              </div>
              {onOpenPlanTab && (
                <button
                  type="button"
                  onClick={onOpenPlanTab}
                  className="text-xs font-semibold text-slate-600 hover:text-rose-700 underline cursor-pointer"
                >
                  Cambiar plan / Reto 60 días
                </button>
              )}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mt-2 [text-wrap:balance]">
              {currentProgram.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-3 max-w-2xl leading-relaxed">
              {currentProgram.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-500 mt-5 font-mono tabular-nums">
              <span>{sessionExercises.length} ejercicios</span>
              <span aria-hidden="true">·</span>
              <span>~{currentProgram.estimatedMinutes} min</span>
              <span aria-hidden="true">·</span>
              <span>~{currentProgram.estimatedKcal} kcal estimadas</span>
            </div>
          </div>

          <div className="mt-7 pt-6 border-t border-slate-100 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs font-medium text-slate-500">Equipo disponible hoy en tu gimnasio</span>
              <div className="flex flex-wrap items-center gap-2">
                {(['kettlebell', 'mancuernas', 'maquinas', 'barra'] as EquipmentType[]).map((eq) => {
                  const active = enabledEquipment[eq] ?? true;
                  return (
                    <button
                      key={eq}
                      type="button"
                      onClick={() => onToggleEquipment(eq)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {EQUIPMENT_LABELS[eq]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-slate-700">Progreso de la sesión</span>
                <span className="font-mono tabular-nums text-slate-600">
                  {completedSets}/{totalSets} series ({progressPercent}%)
                </span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-rose-600 transition-all duration-200"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-slate-200 min-h-[240px] lg:min-h-0">
          <SafeImage
            src={heroStudioImg}
            alt="Kettlebells y mancuernas hexagonales sobre suelo técnico de gimnasio"
            className="w-full h-full lg:h-full object-cover"
            fallbackTitle="Kettlebells y Mancuernas"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent flex flex-col justify-end p-6">
            <div className="text-xs font-medium text-rose-300">Remate metabólico sugerido</div>
            <div className="font-display text-xl font-bold text-white mt-1">
              {finisherPreset.name}
            </div>
            <p className="text-xs text-slate-200 mt-1 line-clamp-2">
              {finisherPreset.description}
            </p>
            <div className="mt-4">
              <button
                type="button"
                onClick={() => onOpenFinisherTimer(finisherPreset.id)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white text-slate-900 hover:bg-slate-100 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer min-h-[40px]"
              >
                <Timer className="w-4 h-4 text-rose-600" aria-hidden="true" />
                <span>Abrir temporizador con este remate</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Day Selector Tabs + Reset */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl overflow-x-auto"
          role="tablist"
          aria-label="Seleccionar día de entrenamiento"
        >
          {programs.map((prog) => {
            const active = prog.id === currentProgram.id;
            return (
              <button
                key={prog.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectDay(prog.id)}
                className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Día {prog.dayNumber}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={resetCurrentSession}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer min-h-[40px]"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Restablecer día</span>
        </button>
      </section>

      {/* Sticky Floating Rest Countdown Banner (follows scroll) */}
      {restSeconds !== null && (
        <div
          className="sticky top-[52px] md:top-[72px] z-20 bg-slate-900/95 backdrop-blur-md text-white rounded-xl shadow-lg border border-slate-700/80 overflow-hidden"
          role="region"
          aria-live="polite"
          aria-label="Reloj de descanso"
        >
          <div className="px-4 py-2.5 sm:px-6 sm:py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Timer className="w-5 h-5 text-rose-400 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-[11px] sm:text-xs text-slate-300 truncate">
                  Descanso · {restExerciseName}
                </div>
                <div className="font-mono text-xl sm:text-2xl font-bold tabular-nums leading-tight">
                  {String(Math.floor(restSeconds / 60)).padStart(2, '0')}:
                  {String(restSeconds % 60).padStart(2, '0')}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  unlockAudio();
                  if (muted) {
                    playTimerTone('countdown', false, soundStyle);
                  }
                  onToggleMute();
                }}
                aria-label={muted ? 'Activar sonido del descanso' : 'Silenciar reloj de descanso'}
                title={muted ? 'Activar sonido' : 'Silenciar'}
                className="p-2 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg cursor-pointer min-h-[38px] min-w-[38px] sm:min-h-[40px] sm:min-w-[40px] inline-flex items-center justify-center"
              >
                {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-rose-400" />}
              </button>
              <button
                type="button"
                onClick={() => setRestSeconds((s) => (s !== null ? Math.max(5, s - 15) : null))}
                className="px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-mono font-medium bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer min-h-[38px] sm:min-h-[40px]"
              >
                -15s
              </button>
              <button
                type="button"
                onClick={() => {
                  setRestTotalSeconds((t) => Math.max(t, (restSeconds || 0) + 15));
                  setRestSeconds((s) => (s !== null ? s + 15 : null));
                }}
                className="px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-mono font-medium bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer min-h-[38px] sm:min-h-[40px]"
              >
                +15s
              </button>
              <button
                type="button"
                onClick={() => setRestSeconds(null)}
                className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg cursor-pointer whitespace-nowrap min-h-[38px] sm:min-h-[40px]"
              >
                Saltar
              </button>
            </div>
          </div>
          <div className="h-1 bg-slate-800 w-full">
            <div
              className="h-full bg-rose-500 transition-all duration-300"
              style={{
                width: `${Math.min(100, Math.max(0, (restSeconds / Math.max(1, restTotalSeconds)) * 100))}%`
              }}
            />
          </div>
        </div>
      )}

      {savedNotice && (
        <div
          className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-5 py-3.5 flex items-center gap-3 text-sm font-medium"
          role="status"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Pre-Workout Injury Prevention Warm-Up */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ShieldCheck
                className={`w-4 h-4 shrink-0 ${allWarmupsDone ? 'text-emerald-600' : 'text-rose-600'}`}
                aria-hidden="true"
              />
              <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
                Calentamiento previo · Prevención de lesiones
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              5–7 min antes de levantar peso para lubricar articulaciones y activar el core según la sesión de hoy.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span
              className={`text-xs font-mono tabular-nums font-semibold ${
                allWarmupsDone ? 'text-emerald-700' : 'text-slate-600'
              }`}
            >
              {warmupDoneCount}/{dayWarmups.length} listos
            </span>

            {!allWarmupsDone && (
              <button
                type="button"
                onClick={markAllWarmupsDone}
                className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[38px]"
              >
                Marcar todo listo
              </button>
            )}

            <button
              type="button"
              onClick={() => setWarmupOpen((o) => !o)}
              aria-expanded={warmupOpen}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[38px]"
            >
              <span>{warmupOpen ? 'Ocultar' : 'Ver calentamiento'}</span>
              {warmupOpen ? (
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {warmupOpen && (
          <div className="divide-y divide-slate-100 border-t border-slate-100">
            {dayWarmups.map((drill, dIdx) => {
              const done = Boolean(currentWarmupDoneMap[drill.id]);
              return (
                <div
                  key={drill.id}
                  className={`px-5 sm:px-6 py-3.5 flex items-start justify-between gap-4 transition-colors ${
                    done ? 'bg-emerald-50/40' : 'bg-white'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 font-mono tabular-nums">
                      <span className="font-semibold text-slate-700">
                        {String(dIdx + 1).padStart(2, '0')}.
                      </span>
                      <span className="text-rose-700 font-semibold">{drill.durationOrReps}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans">{drill.targetArea}</span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900">{drill.name}</div>
                    <p className="text-xs text-slate-600 leading-relaxed">{drill.instruction}</p>
                    <div className="pt-0.5">
                      <a
                        href={getYoutubeTechniqueUrl(drill.name)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-rose-700 hover:text-rose-800"
                      >
                        <PlayCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Ver técnica en YouTube</span>
                        <ExternalLink className="w-3 h-3 shrink-0 opacity-70" aria-hidden="true" />
                      </a>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleWarmupDrill(drill.id)}
                    aria-label={`Marcar calentamiento "${drill.name}" como completado`}
                    className={`min-h-[44px] min-w-[44px] shrink-0 inline-flex items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                      done
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white border-slate-300 text-slate-400 hover:border-slate-900 hover:text-slate-900'
                    }`}
                  >
                    <Check className="w-5 h-5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Exercise Stack */}
      <section className="space-y-4">
        {sessionExercises.map((item, idx) => {
          const exercise = EXERCISES.find((e) => e.id === item.exerciseId);
          if (!exercise) return null;

          const equipmentDisabled = !(enabledEquipment[exercise.equipment] ?? true);
          const alternativeEx = exercise.alternativeId
            ? EXERCISES.find((e) => e.id === exercise.alternativeId)
            : undefined;
          const isCuesOpen = Boolean(expandedCues[item.instanceId]);
          const isCalcOpen = Boolean(expandedCalc[item.instanceId]);
          const exCompletedCount = item.sets.filter((s) => s.completed).length;

          let lastCompletedIdx = -1;
          for (let i = item.sets.length - 1; i >= 0; i--) {
            if (item.sets[i].completed) {
              lastCompletedIdx = i;
              break;
            }
          }
          const lastCompletedSet = lastCompletedIdx >= 0 ? item.sets[lastCompletedIdx] : null;
          const lastCompletedReps = lastCompletedSet ? parseRepsCount(lastCompletedSet.reps) : null;
          const autoOneRm =
            lastCompletedSet && lastCompletedSet.weightKg > 0 && lastCompletedReps !== null
              ? estimateOneRepMax(lastCompletedSet.weightKg, lastCompletedReps)
              : 0;

          const override = rmOverrides[item.instanceId];
          const fallbackReps = parseRepsCount(item.sets[0]?.reps ?? '');
          const calcWeightStr =
            override?.weight ??
            (lastCompletedSet
              ? String(lastCompletedSet.weightKg)
              : String(item.sets[0]?.weightKg ?? exercise.defaultWeightKg));
          const calcRepsStr =
            override?.reps ??
            (lastCompletedSet
              ? lastCompletedReps !== null
                ? String(lastCompletedReps)
                : ''
              : fallbackReps !== null
                ? String(fallbackReps)
                : '');
          const calcWeightNum = parseFloat(calcWeightStr) || 0;
          const calcRepsNum = parseInt(calcRepsStr, 10) || 0;
          const estimatedRm = estimateOneRepMax(calcWeightNum, calcRepsNum);

          return (
            <article
              key={item.instanceId}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden"
            >
              <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono tabular-nums font-medium text-slate-700">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span>{EQUIPMENT_LABELS[exercise.equipment]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{exercise.focus}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">Descanso {exercise.defaultRestSec}s</span>
                  </div>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                    {exercise.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500">
                    {exercise.muscles} · Intensidad calórica: {exercise.calorieIntensity}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedCalc((prev) => ({
                        ...prev,
                        [item.instanceId]: !prev[item.instanceId]
                      }))
                    }
                    aria-expanded={isCalcOpen}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[40px] ${
                      isCalcOpen
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>1RM</span>
                    {autoOneRm > 0 && (
                      <span
                        className={`font-mono tabular-nums ${
                          isCalcOpen ? 'text-rose-300' : 'text-rose-700 font-semibold'
                        }`}
                      >
                        · {autoOneRm.toFixed(1)} kg
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedCues((prev) => ({
                        ...prev,
                        [item.instanceId]: !prev[item.instanceId]
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[40px]"
                  >
                    <span>Técnica</span>
                    {isCuesOpen ? (
                      <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setSwapTargetInstance(item.instanceId)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[40px]"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Cambiar</span>
                  </button>
                </div>
              </div>

              {equipmentDisabled && (
                <div className="px-5 sm:px-6 py-3 bg-amber-50 border-b border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-xs font-medium text-amber-900">
                    Desactivaste "{EQUIPMENT_LABELS[exercise.equipment]}" para hoy.
                    {alternativeEx ? ` Alternativa sugerida: ${alternativeEx.name}.` : ''}
                  </span>
                  {alternativeEx && (
                    <button
                      type="button"
                      onClick={() => swapExercise(item.instanceId, alternativeEx.id)}
                      className="px-3 py-1.5 text-xs font-semibold bg-amber-900 text-white rounded-lg hover:bg-amber-800 whitespace-nowrap self-start sm:self-auto cursor-pointer min-h-[36px]"
                    >
                      Cambiar a {alternativeEx.name}
                    </button>
                  )}
                </div>
              )}

              {isCalcOpen && (
                <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-100 space-y-3 text-xs sm:text-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-semibold text-slate-900">
                      <Calculator className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                      <span>Calculadora de 1RM estimado (Epley)</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      {lastCompletedSet ? (
                        <>
                          <span>
                            {override
                              ? `Valores personalizados · Última completada: Serie ${lastCompletedIdx + 1}`
                              : `Basado en la última serie completada (Serie ${lastCompletedIdx + 1}: ${lastCompletedSet.weightKg} kg × ${lastCompletedSet.reps})`}
                          </span>
                          {override && (
                            <button
                              type="button"
                              onClick={() =>
                                setRmOverrides((prev) => {
                                  const next = { ...prev };
                                  delete next[item.instanceId];
                                  return next;
                                })
                              }
                              className="font-semibold text-rose-700 hover:text-rose-800 underline cursor-pointer"
                            >
                              Usar última serie
                            </button>
                          )}
                        </>
                      ) : (
                        <span>
                          Aún no hay series completadas · completa una serie o simula tus datos
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4 items-end">
                    <div className="sm:col-span-3">
                      <label
                        htmlFor={`rm-weight-${item.instanceId}`}
                        className="block text-xs font-medium text-slate-600 mb-1"
                      >
                        Peso (kg)
                      </label>
                      <input
                        id={`rm-weight-${item.instanceId}`}
                        type="number"
                        step="0.5"
                        min="0"
                        value={calcWeightStr}
                        onChange={(e) =>
                          setRmOverrides((prev) => ({
                            ...prev,
                            [item.instanceId]: {
                              weight: e.target.value,
                              reps: prev[item.instanceId]?.reps ?? calcRepsStr
                            }
                          }))
                        }
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg focus:border-slate-900"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label
                        htmlFor={`rm-reps-${item.instanceId}`}
                        className="block text-xs font-medium text-slate-600 mb-1"
                      >
                        Repeticiones
                      </label>
                      <input
                        id={`rm-reps-${item.instanceId}`}
                        type="number"
                        step="1"
                        min="1"
                        max="50"
                        value={calcRepsStr}
                        onChange={(e) =>
                          setRmOverrides((prev) => ({
                            ...prev,
                            [item.instanceId]: {
                              weight: prev[item.instanceId]?.weight ?? calcWeightStr,
                              reps: e.target.value
                            }
                          }))
                        }
                        placeholder="Ej. 10"
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg focus:border-slate-900"
                      />
                    </div>

                    <div className="sm:col-span-6 flex flex-col sm:items-end justify-center pt-1 sm:pt-0">
                      {estimatedRm > 0 ? (
                        <>
                          <div className="text-xs text-slate-500">1RM estimado</div>
                          <div className="font-mono text-2xl font-bold tabular-nums text-slate-900 leading-tight">
                            {estimatedRm.toFixed(1)} kg
                          </div>
                          <div className="text-[11px] font-mono tabular-nums text-slate-500 mt-1 flex flex-wrap sm:justify-end gap-x-2.5 gap-y-0.5">
                            <span>85% Fuerza: {roundHalfKg(estimatedRm * 0.85)} kg</span>
                            <span aria-hidden="true">·</span>
                            <span>75% Hipertrofia: {roundHalfKg(estimatedRm * 0.75)} kg</span>
                            <span aria-hidden="true">·</span>
                            <span>65% Metabólico: {roundHalfKg(estimatedRm * 0.65)} kg</span>
                          </div>
                        </>
                      ) : (
                        <div className="text-xs text-slate-500 sm:text-right">
                          Ingresa una carga mayor a 0 kg y al menos 1 repetición para calcular tu 1RM.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {isCuesOpen && (
                <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-100 space-y-4 text-xs sm:text-sm">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2 space-y-1.5">
                      <div className="font-semibold text-slate-900">Ejecución clave</div>
                      <ul className="space-y-1 text-slate-600 list-disc pl-4">
                        {exercise.cues.map((cue, cIdx) => (
                          <li key={cIdx}>{cue}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <div className="font-semibold text-slate-900">Respiración y abdomen</div>
                        <p className="text-slate-600 mt-0.5">{exercise.breathingTip}</p>
                      </div>
                      <div>
                        <div className="font-semibold text-rose-700">Error a evitar</div>
                        <p className="text-slate-600 mt-0.5">{exercise.commonMistake}</p>
                      </div>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-500">
                      ¿Dudas con el movimiento o postura?
                    </span>
                    <a
                      href={getYoutubeTechniqueUrl(exercise.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-rose-700 bg-white hover:bg-rose-50 border border-rose-200 rounded-lg transition-colors whitespace-nowrap min-h-[38px]"
                    >
                      <PlayCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Ver técnica en YouTube</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-70" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              )}

              {/* Set Logging Table */}
              <div className="divide-y divide-slate-100">
                <div className="grid grid-cols-12 gap-2 px-5 sm:px-6 py-2.5 text-xs font-medium text-slate-500 bg-slate-50/50">
                  <div className="col-span-2">Serie</div>
                  <div className="col-span-4">Carga (kg)</div>
                  <div className="col-span-4">Reps / Meta</div>
                  <div className="col-span-2 text-right">Hecho</div>
                </div>

                {item.sets.map((set, sIdx) => (
                  <div
                    key={set.id}
                    className={`grid grid-cols-12 gap-2 items-center px-5 sm:px-6 py-2.5 transition-colors ${
                      set.completed ? 'bg-emerald-50/40' : 'bg-white'
                    }`}
                  >
                    <div className="col-span-2 flex items-center gap-2">
                      <span className="font-mono text-sm font-semibold tabular-nums text-slate-700">
                        {sIdx + 1}
                      </span>
                      {item.sets.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeSet(item.instanceId, set.id)}
                          className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                          aria-label={`Eliminar serie ${sIdx + 1}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="col-span-4">
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        value={set.weightKg}
                        onChange={(e) =>
                          updateSetField(
                            item.instanceId,
                            set.id,
                            'weightKg',
                            Math.max(0, Number(e.target.value) || 0)
                          )
                        }
                        aria-label={`Peso serie ${sIdx + 1} en kg`}
                        className="w-full max-w-[110px] px-2.5 py-1.5 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg focus:border-slate-900"
                      />
                    </div>

                    <div className="col-span-4">
                      <input
                        type="text"
                        value={set.reps}
                        onChange={(e) =>
                          updateSetField(item.instanceId, set.id, 'reps', e.target.value)
                        }
                        aria-label={`Repeticiones serie ${sIdx + 1}`}
                        className="w-full max-w-[120px] px-2.5 py-1.5 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg focus:border-slate-900"
                      />
                    </div>

                    <div className="col-span-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => toggleSetComplete(item.instanceId, set.id, exercise)}
                        aria-label={`Marcar serie ${sIdx + 1} de ${exercise.name} como completada`}
                        className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                          set.completed
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-white border-slate-300 text-slate-400 hover:border-slate-900 hover:text-slate-900'
                        }`}
                      >
                        <Check className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="px-5 sm:px-6 py-3 bg-slate-50/40 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => addSet(item.instanceId)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 py-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Añadir serie</span>
                </button>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {exCompletedCount}/{item.sets.length} completadas
                </span>
              </div>
            </article>
          );
        })}

        <button
          type="button"
          onClick={() => setAddExerciseModalOpen(true)}
          className="w-full py-3.5 px-4 border border-dashed border-slate-300 hover:border-slate-900 bg-white hover:bg-slate-50 rounded-xl text-sm font-semibold text-slate-700 hover:text-slate-900 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[48px]"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Añadir ejercicio de fuerza o hipertrofia a esta sesión</span>
        </button>
      </section>

      {/* Finish Session Footer Action */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900">
            Cierre de entrenamiento
          </h3>
          <p className="text-sm text-slate-600 mt-0.5">
            {completedSets === 0
              ? 'Marca al menos una serie completada para registrar la sesión en tu historial.'
              : `Llevas ${completedSets} de ${totalSets} series completadas. Puedes cerrar con ${finisherPreset.name} o guardar ahora.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenFinisherTimer(finisherPreset.id)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[44px]"
          >
            <Flame className="w-4 h-4 text-rose-600" aria-hidden="true" />
            <span>Hacer remate HIIT</span>
          </button>

          <button
            type="button"
            disabled={completedSets === 0}
            onClick={handleSaveSession}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap cursor-pointer min-h-[44px]"
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Finalizar y guardar sesión</span>
          </button>
        </div>
      </section>

      {/* Swap Exercise Modal */}
      {swapTargetInstance && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="swap-modal-title"
        >
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl max-h-[85vh] flex flex-col overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 id="swap-modal-title" className="font-display text-lg font-bold text-slate-900">
                Cambiar ejercicio
              </h2>
              <button
                type="button"
                onClick={() => setSwapTargetInstance(null)}
                className="text-sm font-medium text-slate-500 hover:text-slate-900 px-3 py-1.5 cursor-pointer"
              >
                Cerrar
              </button>
            </div>
            <div className="p-4 overflow-y-auto divide-y divide-slate-100">
              {swapCandidates.map((cand) => (
                <button
                  key={cand.id}
                  type="button"
                  onClick={() => swapExercise(swapTargetInstance, cand.id)}
                  className="w-full text-left px-3 py-3.5 hover:bg-slate-50 rounded-lg transition-colors flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{cand.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {EQUIPMENT_LABELS[cand.equipment]} · {cand.focus} · {cand.defaultSets}×{cand.defaultReps}
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-rose-600 shrink-0">Elegir</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Add Extra Exercise Modal */}
      {addExerciseModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-ex-modal-title"
        >
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl max-h-[85vh] flex flex-col overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <h2 id="add-ex-modal-title" className="font-display text-lg font-bold text-slate-900">
                Añadir ejercicio a la sesión
              </h2>
              <button
                type="button"
                onClick={() => setAddExerciseModalOpen(false)}
                className="text-sm font-medium text-slate-500 hover:text-slate-900 px-3 py-1.5 cursor-pointer"
              >
                Cerrar
              </button>
            </div>
            <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70 flex items-center gap-1 overflow-x-auto">
              {(
                [
                  { id: 'all', label: 'Todos' },
                  { id: 'Hipertrofia', label: 'Hipertrofia' },
                  { id: 'Metabólico', label: 'Metabólico' },
                  { id: 'Fuerza Compuesta', label: 'Fuerza' },
                  { id: 'Core Profundo', label: 'Core' }
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAddFocusFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    addFocusFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="p-4 overflow-y-auto divide-y divide-slate-100">
              {addCandidates.map((cand) => (
                <button
                  key={cand.id}
                  type="button"
                  onClick={() => appendExerciseToSession(cand)}
                  className="w-full text-left px-3 py-3.5 hover:bg-slate-50 rounded-lg transition-colors flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{cand.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {EQUIPMENT_LABELS[cand.equipment]} · {cand.focus} · {cand.defaultSets}×{cand.defaultReps}
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-rose-600 shrink-0">Añadir</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

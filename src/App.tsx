import { useState } from 'react';
import { DEFAULT_PROGRAMS, PLAN_CATALOG } from './data/programs';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  BodyMeasurement,
  CompletedWorkout,
  DayProgram,
  DeficitProfile,
  EquipmentType,
  Exercise,
  PlanId,
  SessionExercise
} from './types';
import { ActiveTab, TopBar } from './components/TopBar';
import { WorkoutView, buildDefaultSessionForProgram } from './components/WorkoutView';
import { ExerciseLibraryView } from './components/ExerciseLibraryView';
import { ProgressView } from './components/ProgressView';
import { PlanView } from './components/PlanView';
import { TimerModal } from './components/TimerModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { SoundStyle } from './utils/sound';

const SAMPLE_MEASUREMENTS: BodyMeasurement[] = [
  { id: 'sample-1', date: '2026-09-28', waistCm: 96.5, weightKg: 85.4, steps: 6800 },
  { id: 'sample-2', date: '2026-10-05', waistCm: 95.8, weightKg: 84.8, steps: 8200 },
  { id: 'sample-3', date: '2026-10-12', waistCm: 94.9, weightKg: 84.1, steps: 9100 },
  { id: 'sample-4', date: '2026-10-19', waistCm: 94.0, weightKg: 83.5, steps: 9400 },
  { id: 'sample-5', date: '2026-10-26', waistCm: 93.2, weightKg: 82.9, steps: 9800 },
  { id: 'sample-6', date: '2026-11-02', waistCm: 92.3, weightKg: 82.2, steps: 10200 }
];

const SAMPLE_WORKOUTS: CompletedWorkout[] = [
  {
    id: 'sample-wk-5',
    date: '2026-11-16',
    dayTitle: 'Día 1: Circuito Metabólico Full-Body',
    exercisesCount: 3,
    setsCompleted: 11,
    totalVolumeKg: 4240,
    estimatedKcal: 430,
    durationMinutes: 46,
    exercises: [
      {
        exerciseId: 'kb-swing',
        exerciseName: 'Kettlebell Swing Ruso',
        equipment: 'kettlebell',
        sets: [
          { weightKg: 16, reps: '20' },
          { weightKg: 20, reps: '20' },
          { weightKg: 20, reps: '20' },
          { weightKg: 20, reps: '18' }
        ]
      },
      {
        exerciseId: 'kb-goblet-squat',
        exerciseName: 'Goblet Squat con Kettlebell',
        equipment: 'kettlebell',
        sets: [
          { weightKg: 18, reps: '12' },
          { weightKg: 20, reps: '12' },
          { weightKg: 20, reps: '12' },
          { weightKg: 20, reps: '10' }
        ]
      },
      {
        exerciseId: 'db-renegade-row',
        exerciseName: 'Remo Renegado con Mancuernas',
        equipment: 'mancuernas',
        sets: [
          { weightKg: 12, reps: '12 totales' },
          { weightKg: 14, reps: '12 totales' },
          { weightKg: 14, reps: '12 totales' }
        ]
      }
    ]
  },
  {
    id: 'sample-wk-4',
    date: '2026-11-14',
    dayTitle: 'Día 5: Hipertrofia Torso (Pecho, Espalda y Hombros)',
    exercisesCount: 3,
    setsCompleted: 10,
    totalVolumeKg: 5180,
    estimatedKcal: 390,
    durationMinutes: 52,
    exercises: [
      {
        exerciseId: 'maq-chest-press',
        exerciseName: 'Press de Pecho en Máquina',
        equipment: 'maquinas',
        sets: [
          { weightKg: 45, reps: '12' },
          { weightKg: 50, reps: '10' },
          { weightKg: 50, reps: '10' },
          { weightKg: 50, reps: '9' }
        ]
      },
      {
        exerciseId: 'maq-seated-row',
        exerciseName: 'Remo en Polea Baja con Agarre Cerrado',
        equipment: 'maquinas',
        sets: [
          { weightKg: 45, reps: '12' },
          { weightKg: 50, reps: '12' },
          { weightKg: 50, reps: '10' }
        ]
      },
      {
        exerciseId: 'db-shoulder-press',
        exerciseName: 'Press Militar Sentado con Mancuernas',
        equipment: 'mancuernas',
        sets: [
          { weightKg: 14, reps: '12' },
          { weightKg: 16, reps: '10' },
          { weightKg: 16, reps: '10' }
        ]
      }
    ]
  },
  {
    id: 'sample-wk-3',
    date: '2026-11-12',
    dayTitle: 'Día 2: Fuerza Inferior + Core Anti-Rotación',
    exercisesCount: 3,
    setsCompleted: 10,
    totalVolumeKg: 4680,
    estimatedKcal: 410,
    durationMinutes: 48,
    exercises: [
      {
        exerciseId: 'db-rdl',
        exerciseName: 'Peso Muerto Rumano con Mancuernas',
        equipment: 'mancuernas',
        sets: [
          { weightKg: 20, reps: '12' },
          { weightKg: 22, reps: '10' },
          { weightKg: 22, reps: '10' },
          { weightKg: 22, reps: '10' }
        ]
      },
      {
        exerciseId: 'maq-leg-press',
        exerciseName: 'Prensa de Piernas Inclinada',
        equipment: 'maquinas',
        sets: [
          { weightKg: 110, reps: '12' },
          { weightKg: 120, reps: '12' },
          { weightKg: 120, reps: '10' }
        ]
      },
      {
        exerciseId: 'maq-pallof-press',
        exerciseName: 'Press Pallof en Polea',
        equipment: 'maquinas',
        sets: [
          { weightKg: 15, reps: '12 c/lado' },
          { weightKg: 15, reps: '12 c/lado' },
          { weightKg: 17.5, reps: '10 c/lado' }
        ]
      }
    ]
  }
];

const DEFAULT_DEFICIT_PROFILE: DeficitProfile = {
  weightKg: 82,
  heightCm: 175,
  age: 30,
  sex: 'masculino',
  activityFactor: 1.55,
  deficitTarget: 450
};

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('entrenar');
  const [activePlanId, setActivePlanId] = useLocalStorage<PlanId>('nucleo_active_plan_v1', 'base-6');
  const [programs, setPrograms] = useLocalStorage<DayProgram[]>('nucleo_programs_v1', DEFAULT_PROGRAMS);
  const [selectedDayId, setSelectedDayId] = useLocalStorage<string>('nucleo_selected_day_v1', DEFAULT_PROGRAMS[0].id);
  const [sessionByDay, setSessionByDay] = useLocalStorage<Record<string, SessionExercise[]>>(
    'nucleo_sessions_v1',
    {}
  );
  const [enabledEquipment, setEnabledEquipment] = useLocalStorage<Record<EquipmentType, boolean>>(
    'nucleo_equipment_v1',
    { kettlebell: true, mancuernas: true, maquinas: true, barra: true }
  );
  const [measurements, setMeasurements] = useLocalStorage<BodyMeasurement[]>(
    'nucleo_measurements_v1',
    []
  );
  const [workouts, setWorkouts] = useLocalStorage<CompletedWorkout[]>('nucleo_workouts_v1', []);
  const [deficitProfile, setDeficitProfile] = useLocalStorage<DeficitProfile>(
    'nucleo_deficit_v1',
    DEFAULT_DEFICIT_PROFILE
  );
  const [weeklyCheckins, setWeeklyCheckins] = useLocalStorage<
    Record<string, 'done' | 'active' | 'pending'>
  >('nucleo_weekly_v1', {});
  const [challengeCompletedDays, setChallengeCompletedDays] = useLocalStorage<number[]>(
    'nucleo_challenge60_days_v1',
    []
  );

  const [timerOpen, setTimerOpen] = useState(false);
  const [timerPresetId, setTimerPresetId] = useState<string | undefined>(undefined);
  const [timerRunning, setTimerRunning] = useState(false);
  const [muted, setMuted] = useLocalStorage<boolean>('nucleo_muted_v1', false);
  const [soundStyle, setSoundStyle] = useLocalStorage<SoundStyle>('nucleo_sound_style_v1', 'digital');

  const activePlanMeta = PLAN_CATALOG.find((p) => p.id === activePlanId) || PLAN_CATALOG[0];

  function handleSelectPlan(planId: PlanId) {
    const found = PLAN_CATALOG.find((p) => p.id === planId);
    if (!found) return;
    setActivePlanId(planId);
    setPrograms(found.programs);
    setSelectedDayId(found.programs[0].id);
  }

  function handleToggleChallengeDay(dayNum: number) {
    setChallengeCompletedDays((prev) =>
      prev.includes(dayNum)
        ? prev.filter((d) => d !== dayNum)
        : [...prev, dayNum].sort((a, b) => a - b)
    );
  }

  function handleResetChallengeDays() {
    setChallengeCompletedDays([]);
  }

  function handleUpdateSession(dayId: string, exercises: SessionExercise[]) {
    setSessionByDay((prev) => ({ ...prev, [dayId]: exercises }));
  }

  function handleToggleEquipment(eq: EquipmentType) {
    setEnabledEquipment((prev) => {
      const currentVal = prev[eq] ?? true;
      const next: Record<EquipmentType, boolean> = {
        kettlebell: prev.kettlebell ?? true,
        mancuernas: prev.mancuernas ?? true,
        maquinas: prev.maquinas ?? true,
        barra: prev.barra ?? true,
        [eq]: !currentVal
      };
      // Keep at least one equipment enabled
      if (!next.kettlebell && !next.mancuernas && !next.maquinas && !next.barra) {
        return prev;
      }
      return next;
    });
  }

  function handleAddExerciseToToday(exercise: Exercise) {
    const program = programs.find((p) => p.id === selectedDayId) || programs[0];
    const currentList =
      sessionByDay[program.id] && sessionByDay[program.id].length > 0
        ? sessionByDay[program.id]
        : buildDefaultSessionForProgram(program);

    const newItem: SessionExercise = {
      instanceId: `${program.id}-${exercise.id}-${Date.now()}`,
      exerciseId: exercise.id,
      sets: Array.from({ length: exercise.defaultSets }, (_, idx) => ({
        id: `set-${Date.now()}-${idx}`,
        weightKg: exercise.defaultWeightKg,
        reps: exercise.defaultReps,
        completed: false
      }))
    };

    handleUpdateSession(program.id, [...currentList, newItem]);
  }

  function handleCompleteWorkout(workout: CompletedWorkout) {
    setWorkouts((prev) => [workout, ...prev]);
  }

  function handleOpenFinisherTimer(presetId: string) {
    setTimerPresetId(presetId);
    setTimerOpen(true);
  }

  function handleCycleDayCheckin(dayKey: string) {
    setWeeklyCheckins((prev) => {
      const curr = prev[dayKey] || 'pending';
      const next = curr === 'pending' ? 'done' : curr === 'done' ? 'active' : 'pending';
      return { ...prev, [dayKey]: next };
    });
  }

  function handleRemoveExerciseFromProgram(dayId: string, exerciseId: string) {
    setPrograms((prev) =>
      prev.map((prog) => {
        if (prog.id !== dayId || prog.exerciseIds.length <= 2) return prog;
        return {
          ...prog,
          exerciseIds: prog.exerciseIds.filter((id) => id !== exerciseId)
        };
      })
    );
    setSessionByDay((prev) => {
      const existing = prev[dayId];
      if (!existing) return prev;
      return {
        ...prev,
        [dayId]: existing.filter((item) => item.exerciseId !== exerciseId)
      };
    });
  }

  function handleResetPrograms() {
    const found = PLAN_CATALOG.find((p) => p.id === activePlanId);
    const target = found ? found.programs : DEFAULT_PROGRAMS;
    setPrograms(target);
    setSelectedDayId(target[0].id);
    setSessionByDay({});
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenTimer={() => setTimerOpen(true)}
        timerActive={timerRunning}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 md:pb-12">
        {activeTab === 'entrenar' && (
          <WorkoutView
            programs={programs}
            selectedDayId={selectedDayId}
            onSelectDay={setSelectedDayId}
            sessionByDay={sessionByDay}
            onUpdateSession={handleUpdateSession}
            enabledEquipment={enabledEquipment}
            onToggleEquipment={handleToggleEquipment}
            onCompleteWorkout={handleCompleteWorkout}
            onOpenFinisherTimer={handleOpenFinisherTimer}
            muted={muted}
            onToggleMute={() => setMuted((m) => !m)}
            soundStyle={soundStyle}
            activePlanName={activePlanMeta.name}
            onOpenPlanTab={() => setActiveTab('plan')}
          />
        )}

        {activeTab === 'ejercicios' && (
          <ExerciseLibraryView onAddExerciseToToday={handleAddExerciseToToday} />
        )}

        {activeTab === 'progreso' && (
          <ProgressView
            measurements={measurements}
            onAddMeasurement={(m) => setMeasurements((prev) => [...prev, m])}
            onDeleteMeasurement={(id) =>
              setMeasurements((prev) => prev.filter((item) => item.id !== id))
            }
            onLoadSampleMeasurements={() => setMeasurements(SAMPLE_MEASUREMENTS)}
            onClearMeasurements={() => setMeasurements([])}
            workouts={workouts}
            onDeleteWorkout={(id) =>
              setWorkouts((prev) => prev.filter((item) => item.id !== id))
            }
            onLoadSampleWorkouts={() => setWorkouts(SAMPLE_WORKOUTS)}
            deficitProfile={deficitProfile}
            onUpdateDeficitProfile={setDeficitProfile}
            onGoToTrain={() => setActiveTab('entrenar')}
          />
        )}

        {activeTab === 'plan' && (
          <PlanView
            activePlanId={activePlanId}
            onSelectPlan={handleSelectPlan}
            programs={programs}
            weeklyCheckins={weeklyCheckins}
            onCycleDayCheckin={handleCycleDayCheckin}
            challengeCompletedDays={challengeCompletedDays}
            onToggleChallengeDay={handleToggleChallengeDay}
            onResetChallengeDays={handleResetChallengeDays}
            onStartDay={(dayId) => {
              setSelectedDayId(dayId);
              setActiveTab('entrenar');
            }}
            onRemoveExerciseFromProgram={handleRemoveExerciseFromProgram}
            onResetPrograms={handleResetPrograms}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-5 flex items-center justify-between text-xs text-slate-500">
          <span>Núcleo · Entrenamiento metabólico con mancuernas, kettlebells y máquinas</span>
          <span>Datos guardados localmente en tu navegador</span>
        </div>
      </footer>

      <TimerModal
        isOpen={timerOpen}
        onClose={() => setTimerOpen(false)}
        initialPresetId={timerPresetId}
        muted={muted}
        onToggleMute={() => setMuted((m) => !m)}
        soundStyle={soundStyle}
        onChangeSoundStyle={setSoundStyle}
        onTimerStatusChange={setTimerRunning}
      />

      <OfflineIndicator />
    </div>
  );
}
